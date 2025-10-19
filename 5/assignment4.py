"""
CS 6120 - Assignment 4: N-gram Language Models
Auto-correct algorithm using n-gram language modeling
"""

import nltk
from collections import defaultdict, Counter


class SpecialTokens:
    """Container for special tokens used in language modeling"""
    def __init__(self, start_token="<s>", end_token="<e>", unknown_token="<unk>"):
        self.start_token = start_token
        self.end_token = end_token
        self.unknown_token = unknown_token


class NGramModel:
    """Model class to store n-gram counts and parameters"""
    def __init__(self, n_gram_counts, n_plus1_gram_counts, vocab_size, k=1.0):
        # dictionary of n grams counts
        self.n_gram_counts = n_gram_counts
        # dictionary of n+1 grams counts
        self.n_plus1_gram_counts = n_plus1_gram_counts
        # number of words
        self.vocabulary_size = vocab_size
        # positive constant, smoothing parameter
        self.k = k


# ============================================================================
# Q1: Preprocessing and Vocabulary
# ============================================================================

def read_and_tokenize_sentences(filename, sample_delimiter='\n'):
    """
    Read file and tokenize sentences using NLTK.

    Args:
        filename: Path to the text file
        sample_delimiter: Delimiter for splitting sentences (default: newline)

    Returns:
        List of tokenized sentences (list of lists of tokens)
    """
    tokenized_data = []

    with open(filename, 'r', encoding='utf-8') as f:
        # Read entire file
        content = f.read()

        # Split by delimiter to get individual sentences
        sentences = content.split(sample_delimiter)

        # Tokenize each sentence using NLTK
        for sentence in sentences:
            sentence = sentence.strip()
            if sentence:  # Skip empty lines
                # Use NLTK tokenizer
                tokens = nltk.word_tokenize(sentence.lower())
                if tokens:  # Only add non-empty tokenized sentences
                    tokenized_data.append(tokens)

    return tokenized_data


def get_words_with_nplus_frequency(tokenized_sentences, count_threshold):
    """
    Get words that appear at least count_threshold times.

    Args:
        tokenized_sentences: List of tokenized sentences
        count_threshold: Minimum frequency for a word to be in vocabulary

    Returns:
        List of words that appear >= count_threshold times
    """
    # Count word frequencies
    word_counts = Counter()

    for sentence in tokenized_sentences:
        for word in sentence:
            word_counts[word] += 1

    # Filter words that meet threshold
    vocabulary = [word for word, count in word_counts.items()
                  if count >= count_threshold]

    return vocabulary


def replace_oov_words_by_unk(tokenized_sentences, vocabulary, unknown_token="<unk>"):
    """
    Replace out-of-vocabulary words with unknown token.

    Args:
        tokenized_sentences: List of tokenized sentences
        vocabulary: List of known vocabulary words
        unknown_token: Token to use for unknown words

    Returns:
        List of tokenized sentences with OOV words replaced
    """
    # Convert vocabulary to set for O(1) lookup
    vocab_set = set(vocabulary)

    # Replace OOV words
    processed_sentences = []
    for sentence in tokenized_sentences:
        new_sentence = [word if word in vocab_set else unknown_token
                       for word in sentence]
        processed_sentences.append(new_sentence)

    return processed_sentences


def preprocess_data(filename, count_threshold, special_tokens,
                    sample_delimiter='\n', split_ratio=0.8):
    """
    Ungraded: You do not need to change this function.
    Preprocess data, i.e.,
    - Find tokens that appear at least N times in the training data.
    - Replace tokens that appear less than N times by "<unk>".

    Args:
        filename: Path to data file
        count_threshold: Words whose count is less than this are treated as unknown
        special_tokens: SpecialTokens object
        sample_delimiter: Delimiter for sentences (default: '\n')
        split_ratio: Train/test split ratio (default: 0.8)

    Returns:
        training_data: List of lists denoting tokenized sentences
        test_data: Same format as training_data
        vocabulary: List of vocabulary words
    """
    # Create sentences and tokenize the data to create a list of strings
    tokenized_data = read_and_tokenize_sentences(filename, sample_delimiter)

    # Create the training / test splits
    train_size = int(len(tokenized_data) * split_ratio)
    train_data = tokenized_data[0:train_size]
    test_data = tokenized_data[train_size:]

    # Get the closed vocabulary using the train data
    vocabulary = get_words_with_nplus_frequency(train_data, count_threshold)

    # For the train data, replace less common words with unknown token
    train_data_replaced = replace_oov_words_by_unk(
        train_data, vocabulary, unknown_token=special_tokens.unknown_token)

    # For the test data, replace less common words with "<unk>"
    test_data_replaced = replace_oov_words_by_unk(
        test_data, vocabulary, unknown_token=special_tokens.unknown_token)

    return train_data_replaced, test_data_replaced, vocabulary


# ============================================================================
# Q2: N-Gram Counting
# ============================================================================

def count_n_grams(data, n, special_tokens):
    """
    Count all n-grams in the data.

    Args:
        data: List of lists of words
        n: Number of words in a sequence
        special_tokens: A structure that contains:
            - start_token = "<s>"
            - end_token = "<e>"
            - unknown_token = "<unk>"

    Returns:
        A dictionary that maps a tuple of n-words to its frequency
    """
    # Initialize dictionary of n-grams and their counts
    n_grams = {}

    # Process each sentence
    for sentence in data:
        # Add start and end tokens
        # For n-grams, we need (n-1) start tokens at the beginning
        padded_sentence = [special_tokens.start_token] * (n - 1) + sentence + [special_tokens.end_token]

        # Extract n-grams using a sliding window
        for i in range(len(padded_sentence) - n + 1):
            # Get n-gram as tuple
            ngram = tuple(padded_sentence[i:i+n])

            # Increment count
            if ngram in n_grams:
                n_grams[ngram] += 1
            else:
                n_grams[ngram] = 1

    return n_grams


# ============================================================================
# Q3: Estimate the Probabilities
# ============================================================================

def estimate_probabilities(context_tokens, ngram_model):
    """
    Estimate the probabilities of a next word using the n-gram counts
    with k-smoothing.

    Args:
        context_tokens: A sequence of words (the context/prefix)
        ngram_model: a structure that contains:
            - n_gram_counts: Dictionary of counts of n-grams
            - n_plus1_gram_counts: Dictionary of counts of (n+1)-grams
            - vocabulary_size: number of words
            - k: positive constant, smoothing parameter

    Returns:
        A dictionary mapping from next words to probability
    """
    probabilities = {}

    # Convert context to tuple for dictionary lookup
    context = tuple(context_tokens)

    # Get the count of the context (n-gram)
    context_count = ngram_model.n_gram_counts.get(context, 0)

    # Get vocabulary size and k for smoothing
    V = ngram_model.vocabulary_size
    k = ngram_model.k

    # Calculate probability for each possible next word
    # We look through all (n+1)-grams that start with our context
    for ngram_plus1, count in ngram_model.n_plus1_gram_counts.items():
        # Check if this (n+1)-gram starts with our context
        if ngram_plus1[:-1] == context:
            # The last word is the next word
            next_word = ngram_plus1[-1]

            # Apply k-smoothing formula:
            # P(w_t | w_{t-n}...w_{t-1}) = (C(w_{t-n}...w_t) + k) / (C(w_{t-n}...w_{t-1}) + k*V)
            probability = (count + k) / (context_count + k * V)
            probabilities[next_word] = probability

    # Also need to handle words that never appeared after this context
    # For efficiency, we only calculate probabilities for words we've seen
    # If a word is not in probabilities dict, it would have probability k / (context_count + k*V)

    return probabilities


# ============================================================================
# Q4: Infer N-Grams
# ============================================================================

def predict_next_word(sentence_beginning, model):
    """
    Predict the next word with maximum probability.

    Argument:
        sentence_beginning: a string
        model: an NGramModel object

    Returns:
        a string with the next word that is most likely to appear after the
        sentence_beginning input using the defined model
    """
    # Tokenize the input sentence
    tokens = nltk.word_tokenize(sentence_beginning.lower())

    # Determine the context length based on the model
    # The n_gram_counts tells us the n-gram order
    # We need to figure out n from the model
    # Look at any n-gram in n_gram_counts to determine n
    if model.n_gram_counts:
        n = len(next(iter(model.n_gram_counts)))
    else:
        # Default fallback
        return ""

    # Get the last (n) tokens as context
    context_tokens = tokens[-(n):]

    # If we don't have enough context, pad with start tokens
    special_tokens = SpecialTokens()
    while len(context_tokens) < n:
        context_tokens.insert(0, special_tokens.start_token)

    # Get probabilities for next words
    probabilities = estimate_probabilities(context_tokens, model)

    # Find word with maximum probability
    if not probabilities:
        return ""

    next_word = max(probabilities, key=probabilities.get)

    return next_word


# ============================================================================
# Q5: Extra Credit - Stylistic N-Grams
# ============================================================================

class StyleGram:
    """
    Class for style-based n-gram modeling.
    Trains separate models for different writing styles and predicts
    which style a passage belongs to.
    """

    def __init__(self, style_files):
        """
        Initialize and train models for each style.

        Args:
            style_files: List of filenames for different writing styles
        """
        self.style_files = style_files
        self.models = []
        self.vocabularies = []

        special_tokens = SpecialTokens()

        # Train a model for each style
        for filename in style_files:
            # Read and tokenize
            tokenized_data = read_and_tokenize_sentences(filename)

            # Build vocabulary (use threshold of 2)
            vocabulary = get_words_with_nplus_frequency(tokenized_data, count_threshold=2)
            self.vocabularies.append(vocabulary)

            # Replace OOV words
            processed_data = replace_oov_words_by_unk(
                tokenized_data, vocabulary, unknown_token=special_tokens.unknown_token
            )

            # Build bigram and trigram models
            bigram_counts = count_n_grams(processed_data, 2, special_tokens)
            trigram_counts = count_n_grams(processed_data, 3, special_tokens)

            # Create model
            model = NGramModel(
                bigram_counts,
                trigram_counts,
                len(vocabulary),
                k=1.0
            )
            self.models.append(model)

    def write_in_style_ngram(self, passage):
        """
        Takes a passage in, matches it with a style, and predicts the next word.

        Args:
            passage: A string that contains a passage

        Returns:
            word: single word (string)
            probability_word: probability associated with the word (float)
            style_index: index of "style" it originated from (e.g., 0 for 1st file) (int)
            probability_style: probability associated with the style (float)
        """
        # Tokenize passage
        tokens = nltk.word_tokenize(passage.lower())

        # Calculate likelihood of passage under each style model
        style_probabilities = []

        for i, model in enumerate(self.models):
            # Calculate probability of passage under this model
            log_prob = 0
            special_tokens = SpecialTokens()

            # Pad with start tokens
            padded_tokens = [special_tokens.start_token] * 2 + tokens

            # Calculate bigram probability for passage
            for j in range(len(padded_tokens) - 1):
                context = tuple(padded_tokens[j:j+1])
                bigram = tuple(padded_tokens[j:j+2])

                # Get counts
                context_count = model.n_gram_counts.get(context, 0)
                bigram_count = model.n_plus1_gram_counts.get(bigram, 0)

                # Smoothed probability
                prob = (bigram_count + model.k) / (context_count + model.k * model.vocabulary_size)

                # Add log probability
                import math
                log_prob += math.log(prob) if prob > 0 else math.log(1e-10)

            style_probabilities.append(log_prob)

        # Find most likely style
        style_index = style_probabilities.index(max(style_probabilities))
        best_model = self.models[style_index]

        # Normalize style probabilities
        import math
        max_log_prob = max(style_probabilities)
        exp_probs = [math.exp(p - max_log_prob) for p in style_probabilities]
        total = sum(exp_probs)
        normalized_probs = [p / total for p in exp_probs]
        probability_style = normalized_probs[style_index]

        # Predict next word using the best style model
        word = predict_next_word(passage, best_model)

        # Get probability of that word
        context_tokens = tokens[-1:]  # Last token for bigram
        probs = estimate_probabilities(tuple(context_tokens), best_model)
        probability_word = probs.get(word, 0.0)

        return word, probability_word, style_index, probability_style
