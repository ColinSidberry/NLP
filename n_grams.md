# From Word Counts to Language Models: A Unified View of NLP Fundamentals

## Abstract

This paper traces the pedagogical arc from simple word counting to probabilistic language modeling, demonstrating how each technique in a typical NLP curriculum builds toward the same goal: predicting the next word in a sequence. Using a consistent running example—the sentence "attention is all you need for transformers"—we show how prefix expansion, sentiment analysis, spell-checking, and n-gram models are interconnected components of the same underlying framework. We map each technique to the standard ML pipeline (data prep, feature extraction, training, evaluation, inference) and demonstrate how the core challenge of vocabulary handling evolves across methods. This unified perspective prepares students to understand language models not as a disconnected topic, but as the formal culmination of techniques they have already implemented.

---

## 1. Introduction

Consider the sentence: **"attention is all you need for transformers"**

A simple question: *What word comes after "attention is"?*

This question—predicting the next word in a sequence—is the foundational problem of language modeling. Yet students often encounter this topic only after working through seemingly unrelated tasks: autocomplete, sentiment analysis, and spell-checking. This paper demonstrates that these tasks are not preparatory exercises but rather building blocks of the same probabilistic framework.

We use a running example throughout:

**Training Corpus** (movie reviews):
```
[Positive] "this movie was amazing and wonderful"
[Positive] "the film was fantastic"
[Negative] "this movie was terrible"
[Negative] "the film was awful and boring"
```

**Test Sentences**:
- "attention is all you need for transformers"
- "this movie was amazng" (typo)
- "the fil" (prefix)

By the end, you'll see how each technique contributes to answering: *What should come next?*

---

## 2. The Conceptual Thread: Expanding Context Windows

### 2.1 Assignment 1: No Context (Prefix Expansion)

**The Question**: "What words start with 'fil'?"

**Method**: Build a vocabulary from all words, then filter by prefix.

**Example with our corpus**:

```python
# Data Prep: lowercase, remove punctuation
corpus = "this movie was amazing and wonderful the film was fantastic..."
words = corpus.split()
# ['this', 'movie', 'was', 'amazing', 'and', 'wonderful',
#  'the', 'film', 'was', 'fantastic', ...]

# Feature Extraction: Count frequencies
from collections import Counter
vocab = Counter(words)
# vocab = {'this': 2, 'movie': 2, 'was': 4, 'film': 2,
#          'amazing': 1, 'fantastic': 1, 'terrible': 1, ...}

# Inference: Prefix matching
prefix = "fil"
candidates = [word for word in vocab if word.startswith(prefix)]
# candidates = ['film']
ranked = sorted(candidates, key=lambda w: vocab[w], reverse=True)
# ranked = ['film'] (appears 2 times)
```

**What's happening probabilistically**:

$$P(\text{film}) = \frac{\text{count}(\text{film})}{\text{total words}} = \frac{2}{22} \approx 0.09$$

**Limitation**: No context. "fil" → "film" whether we're completing "the fil___" or "a fil___"

**Context Window**: None (unigram model)

---

### 2.2 Lab 3: Full Document Context (Sentiment Analysis)

**The Question**: "What sentiment does 'amazing' signal?"

**Method**: Condition word probabilities on document class.

**Example with our corpus**:

```python
# Data Prep: Split into train/test
train_pos = ["this movie was amazing and wonderful",
             "the film was fantastic"]
train_neg = ["this movie was terrible",
             "the film was awful and boring"]

# Feature Extraction: Count words per class
from collections import defaultdict
freqs = defaultdict(int)

for tweet in train_pos:
    for word in tweet.split():
        freqs[(word, 1)] += 1  # 1 = positive

for tweet in train_neg:
    for word in tweet.split():
        freqs[(word, 0)] += 1  # 0 = negative

# freqs = {('amazing', 1): 1, ('wonderful', 1): 1,
#          ('fantastic', 1): 1, ('terrible', 0): 1, ...}

# Model Training: Calculate likelihoods
def train_naive_bayes(freqs, train_pos, train_neg):
    vocab = set([word for (word, label) in freqs.keys()])
    V = len(vocab)

    N_pos = sum([freqs[(w, 1)] for w in vocab])
    N_neg = sum([freqs[(w, 0)] for w in vocab])

    # Laplace smoothing
    loglikelihood = {}
    for word in vocab:
        loglikelihood[(word, 1)] = np.log(
            (freqs.get((word, 1), 0) + 1) / (N_pos + V)
        )
        loglikelihood[(word, 0)] = np.log(
            (freqs.get((word, 0), 0) + 1) / (N_neg + V)
        )

    logprior = np.log(len(train_pos) / (len(train_pos) + len(train_neg)))

    return logprior, loglikelihood

# Inference: Test sentence
test = "this movie was amazing"
score = logprior
for word in test.split():
    score += loglikelihood.get((word, 1), 0)  # Add positive likelihood
    score -= loglikelihood.get((word, 0), 0)  # Subtract negative likelihood

# If score > 0: positive, else: negative
```

**What's happening probabilistically**:

$$P(\text{positive}|\text{this movie was amazing}) \propto P(\text{this}|\text{pos}) \cdot P(\text{movie}|\text{pos}) \cdot P(\text{was}|\text{pos}) \cdot P(\text{amazing}|\text{pos})$$

**Key insight**: We're now conditioning on context (the class label), but still treating each word independently (bag-of-words).

**Context Window**: Entire document (but words treated independently)

---

### 2.3 Assignment 3: Edit Distance Context (Spell-Checking)

**The Question**: "What valid word is closest to 'amazng'?"

**Method**: Generate candidates within edit distance, rank by frequency.

**Example**:

```python
# Data Prep: Build valid vocabulary
vocab = Counter(['amazing', 'film', 'movie', 'was', 'this', ...])
valid_words = set(vocab.keys())

# Inference: Find candidates
typo = "amazng"

# Generate all 1-edit candidates
def edits_one(word):
    letters = 'abcdefghijklmnopqrstuvwxyz'
    splits     = [(word[:i], word[i:]) for i in range(len(word) + 1)]
    deletes    = [L + R[1:] for L, R in splits if R]
    inserts    = [L + c + R for L, R in splits for c in letters]
    replaces   = [L + c + R[1:] for L, R in splits if R for c in letters]
    transposes = [L + R[1] + R[0] + R[2:] for L, R in splits if len(R)>1]
    return set(deletes + inserts + replaces + transposes)

candidates_1 = edits_one(typo) & valid_words
# candidates_1 might include: {'amazing'}

# Rank by frequency (language model!)
def probable_substitutes(typo, vocab, valid_words):
    candidates = edits_one(typo) & valid_words
    if not candidates:
        candidates = (edits_one(e2) for e2 in edits_one(typo))
        candidates = set(c for cands in candidates for c in cands) & valid_words

    # Rank by P(word) = count(word) / total
    ranked = sorted(candidates, key=lambda w: vocab[w], reverse=True)
    return ranked

result = probable_substitutes("amazng", vocab, valid_words)
# result = ['amazing']  (most frequent among candidates)
```

**What's happening probabilistically** (Noisy Channel Model):

$$P(\text{intended}|\text{typo}) \propto P(\text{typo}|\text{intended}) \cdot P(\text{intended})$$

We're approximating:
- $P(\text{typo}|\text{intended})$ = uniform over 1-2 edit distance
- $P(\text{intended})$ = frequency from corpus (unigram LM)

**Context Window**: Character-level neighbors

---

### 2.4 Assignment 4: Sequential Context (N-gram Language Models)

**The Question**: "What word follows 'attention is'?"

**Method**: Condition on previous n-1 words.

**Example with new training corpus**:

```
"attention is all you need"
"attention is important for transformers"
"transformers are amazing"
```

```python
# Data Prep: Add sentence boundaries
def preprocess(sentence):
    return ['<s>'] + sentence.lower().split() + ['</s>']

corpus = [
    preprocess("attention is all you need"),
    preprocess("attention is important for transformers"),
    preprocess("transformers are amazing")
]
# corpus = [
#   ['<s>', 'attention', 'is', 'all', 'you', 'need', '</s>'],
#   ['<s>', 'attention', 'is', 'important', 'for', 'transformers', '</s>'],
#   ['<s>', 'transformers', 'are', 'amazing', '</s>']
# ]

# Feature Extraction: Build n-gram counts
from collections import defaultdict

# Unigrams
unigram_counts = Counter()
for sent in corpus:
    for word in sent:
        unigram_counts[word] += 1

# Bigrams
bigram_counts = defaultdict(int)
for sent in corpus:
    for i in range(len(sent) - 1):
        bigram = (sent[i], sent[i+1])
        bigram_counts[bigram] += 1

# Trigrams
trigram_counts = defaultdict(int)
for sent in corpus:
    for i in range(len(sent) - 2):
        trigram = (sent[i], sent[i+1], sent[i+2])
        trigram_counts[trigram] += 1

# Model Training: MLE probabilities
def trigram_probability(w1, w2, w3):
    """P(w3 | w1, w2) = C(w1, w2, w3) / C(w1, w2)"""
    numerator = trigram_counts.get((w1, w2, w3), 0)
    denominator = bigram_counts.get((w1, w2), 0)

    if denominator == 0:
        return 0  # Unseen context

    return numerator / denominator

# Inference: What follows "attention is"?
context = ("attention", "is")
possible_words = ['all', 'important', 'the', 'amazing']

for word in possible_words:
    prob = trigram_probability("attention", "is", word)
    print(f"P({word} | attention is) = {prob:.2f}")

# Output:
# P(all | attention is) = 0.50      (appears 1 out of 2 times)
# P(important | attention is) = 0.50 (appears 1 out of 2 times)
# P(the | attention is) = 0.00      (never seen)
# P(amazing | attention is) = 0.00  (never seen)
```

**What's happening probabilistically**:

$$P(\text{all}|\text{attention is}) = \frac{\text{count}(\text{attention is all})}{\text{count}(\text{attention is})} = \frac{1}{2} = 0.5$$

**The Vocabulary Problem**: What if we ask about "P(transformers | attention is)"? It's 0, even though it's a valid English sentence!

**Context Window**: Previous 2 words (trigram model)

---

### 2.5 Summary: The Context Evolution

| Model | Context | Example Query | Answer Method |
|-------|---------|---------------|---------------|
| **Prefix** | None | "fil___" → ? | Match prefix, rank by $P(\text{word})$ |
| **Sentiment** | Class label | "amazing" in positive/negative? | $P(\text{word}\|\text{class})$ |
| **Spell-check** | Edit neighbors | "amazng" → ? | $P(\text{word})$ over edit candidates |
| **N-gram** | Previous n-1 words | "attention is" → ? | $P(\text{word}\|\text{w}_1, \text{w}_2)$ |

**Key insight**: We're always estimating $P(\text{word}|\text{context})$, but "context" evolves:
- **None** → **Document class** → **Character edits** → **Sequential history**

---

## 3. The ML Pipeline View: What Carries Over?

### 3.1 Data Preparation Across Topics

Let's trace our example sentence through each prep stage:

**Raw input**: `"Attention is all you need for Transformers!"`

#### Assignment 1 (Prefix):
```python
# Remove punctuation, lowercase
text = "Attention is all you need for Transformers!"
processed = text.lower().replace("!", "")
# "attention is all you need for transformers"

tokens = processed.split()
# ['attention', 'is', 'all', 'you', 'need', 'for', 'transformers']
```

#### Lab 3 (Sentiment):
```python
# Twitter-specific cleaning
import re
def process_tweet(tweet):
    # Remove @mentions, hashtags, URLs
    tweet = re.sub(r'@\w+', '', tweet)
    tweet = re.sub(r'#\w+', '', tweet)
    tweet = re.sub(r'http\S+', '', tweet)
    # Lowercase, remove punctuation
    tweet = re.sub(r'[^a-z\s]', '', tweet.lower())
    return tweet

text = "Attention is all you need for Transformers!"
processed = process_tweet(text)
# "attention is all you need for transformers"
```

#### Assignment 4 (N-grams):
```python
# Add sentence boundaries
def preprocess_for_lm(text):
    # Sentence tokenization (simplified)
    sentences = text.split('.')

    processed = []
    for sent in sentences:
        if sent.strip():
            tokens = sent.lower().split()
            # Add boundaries
            tokens = ['<s>'] + tokens + ['</s>']
            processed.append(tokens)

    return processed

text = "Attention is all you need for Transformers!"
processed = preprocess_for_lm(text)
# [['<s>', 'attention', 'is', 'all', 'you', 'need', 'for', 'transformers', '</s>']]
```

**What evolved**:
- Assignment 1 → Lab 3: Added regex cleaning (domain-specific)
- Lab 3 → Assignment 4: Added **sentence boundaries** (`<s>`, `</s>`)

**Why boundaries matter**:
```python
# Without boundaries
bigrams = [('attention', 'is'), ('is', 'all'), ...]

# With boundaries
bigrams = [('<s>', 'attention'), ('attention', 'is'), ..., ('transformers', '</s>')]

# Now we can ask: "What word starts a sentence?"
P(word | <s>)  # Probability of starting with 'word'
```

---

### 3.2 Feature Extraction: From Words to Sequences

**The key transformation**: Single words → Word sequences

#### Assignment 1: Single Word Features
```python
# Input: "attention is all you need"
# Feature: Each word independently
features = ['attention', 'is', 'all', 'you', 'need']
```

#### Lab 3: Word-Class Features
```python
# Input: "this movie was amazing" → Positive
# Feature: (word, class) pairs
features = {
    ('this', 1): 1,
    ('movie', 1): 1,
    ('was', 1): 1,
    ('amazing', 1): 1
}
```

#### Assignment 4: N-gram Features
```python
# Input: "attention is all you need"
# Feature: Overlapping n-grams

# Unigrams (n=1)
unigrams = ['attention', 'is', 'all', 'you', 'need']

# Bigrams (n=2)
sent = ['<s>', 'attention', 'is', 'all', 'you', 'need', '</s>']
bigrams = []
for i in range(len(sent) - 1):
    bigrams.append((sent[i], sent[i+1]))
# [('<s>', 'attention'), ('attention', 'is'), ('is', 'all'),
#  ('all', 'you'), ('you', 'need'), ('need', '</s>')]

# Trigrams (n=3)
trigrams = []
for i in range(len(sent) - 2):
    trigrams.append((sent[i], sent[i+1], sent[i+2]))
# [('<s>', 'attention', 'is'), ('attention', 'is', 'all'),
#  ('is', 'all', 'you'), ('all', 'you', 'need'), ('you', 'need', '</s>')]
```

**Key insight**: Trigrams capture **local context**:
- `('attention', 'is', 'all')` tells us "all" follows "attention is"
- `('<s>', 'attention', 'is')` tells us "attention is" can start a sentence

---

### 3.3 Model Training: The Probability Estimation

All methods estimate probabilities via **counting + normalization**:

#### Assignment 1: Unigram Model
```python
# Training
from collections import Counter
corpus = "attention is all you need for transformers".split()
counts = Counter(corpus)
# counts = {'attention': 1, 'is': 1, 'all': 1, 'you': 1,
#           'need': 1, 'for': 1, 'transformers': 1}

total = sum(counts.values())  # 7

# Model: P(word)
def unigram_prob(word):
    return counts[word] / total

# Examples
P('attention') = 1/7 ≈ 0.143
P('transformers') = 1/7 ≈ 0.143
P('the') = 0/7 = 0.0  # OOV!
```

#### Lab 3: Class-Conditional Model
```python
# Training (from earlier example)
freqs = {('amazing', 1): 1, ('terrible', 0): 1, ...}
N_pos = 10  # total positive words
N_neg = 8   # total negative words
V = 15      # vocab size

# Model: P(word | class) with Laplace smoothing
def word_prob(word, label):
    count = freqs.get((word, label), 0)
    total = N_pos if label == 1 else N_neg
    return (count + 1) / (total + V)  # Add-1 smoothing

# Examples
P('amazing' | positive) = (1 + 1) / (10 + 15) = 2/25 = 0.08
P('amazing' | negative) = (0 + 1) / (8 + 15) = 1/23 ≈ 0.043
# 'amazing' is more likely in positive class ✓
```

#### Assignment 4: N-gram Model
```python
# Training (from earlier)
trigram_counts = {
    ('<s>', 'attention', 'is'): 2,
    ('attention', 'is', 'all'): 1,
    ('attention', 'is', 'important'): 1,
    # ...
}
bigram_counts = {
    ('attention', 'is'): 2,
    ('is', 'all'): 1,
    # ...
}

# Model: P(w3 | w1, w2)
def trigram_prob_mle(w1, w2, w3):
    """Maximum Likelihood Estimation"""
    return trigram_counts.get((w1, w2, w3), 0) / bigram_counts.get((w1, w2), 1)

# Examples
P('all' | 'attention', 'is') = 1/2 = 0.5
P('important' | 'attention', 'is') = 1/2 = 0.5
P('transformers' | 'attention', 'is') = 0/2 = 0.0  # Never seen together!
```

**The Zero Probability Problem**:

All three methods face this:
- Unigram: Unseen word → P(word) = 0
- Sentiment: Word not in class → P(word|class) = 0
- N-gram: Unseen context → P(word|context) = 0

**Solutions**:
- Lab 3: **Laplace smoothing** (add 1 to all counts)
- Assignment 4: **Add-k, Interpolation, Backoff**

---

### 3.4 Smoothing: Solving the Zero Problem

Let's fix our trigram model with different smoothing methods:

**The problem**:
```python
# We trained on:
# "attention is all you need"
# "attention is important for transformers"

# We want: P(transformers | attention is)
P('transformers' | 'attention', 'is') = 0/2 = 0.0  # MLE fails!
```

#### Solution 1: Laplace (Add-1) Smoothing
```python
def trigram_prob_laplace(w1, w2, w3, V):
    """Add 1 to all counts"""
    numerator = trigram_counts.get((w1, w2, w3), 0) + 1
    denominator = bigram_counts.get((w1, w2), 0) + V
    return numerator / denominator

V = 10  # vocab size

# Now:
P('all' | 'attention', 'is') = (1+1) / (2+10) = 2/12 ≈ 0.167  # Down from 0.5
P('transformers' | 'attention', 'is') = (0+1) / (2+10) = 1/12 ≈ 0.083  # Up from 0.0
```

**Trade-off**: Helps unseen n-grams, but **hurts** seen n-grams (0.5 → 0.167)

#### Solution 2: Add-k Smoothing (k < 1)
```python
def trigram_prob_addk(w1, w2, w3, k, V):
    """Add k to all counts (k < 1)"""
    numerator = trigram_counts.get((w1, w2, w3), 0) + k
    denominator = bigram_counts.get((w1, w2), 0) + k * V
    return numerator / denominator

k = 0.1
V = 10

P('all' | 'attention', 'is') = (1+0.1) / (2+1) = 1.1/3 ≈ 0.367  # Less penalty
P('transformers' | 'attention', 'is') = (0+0.1) / (2+1) = 0.1/3 ≈ 0.033
```

**Better**: Less penalty to seen n-grams, but k is a hyperparameter to tune.

#### Solution 3: Linear Interpolation
```python
# Combine unigram, bigram, trigram models
def trigram_prob_interpolated(w1, w2, w3, λ1, λ2, λ3):
    """Weighted combination of n-gram orders"""
    # λ1 + λ2 + λ3 = 1

    # Trigram probability
    p_tri = trigram_counts.get((w1, w2, w3), 0) / bigram_counts.get((w1, w2), 1)

    # Bigram probability
    p_bi = bigram_counts.get((w2, w3), 0) / unigram_counts.get(w2, 1)

    # Unigram probability
    total_words = sum(unigram_counts.values())
    p_uni = unigram_counts.get(w3, 0) / total_words

    return λ3 * p_tri + λ2 * p_bi + λ1 * p_uni

# Example weights
λ1, λ2, λ3 = 0.1, 0.3, 0.6

# For "attention is transformers":
p_tri = 0/2 = 0.0          # Never seen
p_bi = 0/1 = 0.0           # "is transformers" never seen
p_uni = 1/20 = 0.05        # "transformers" appears once

P('transformers' | 'attention', 'is') = 0.6*0 + 0.3*0 + 0.1*0.05 = 0.005
```

**Best**: Falls back to lower-order n-grams when higher-order fails.

**Comparison**:
```python
# Original problem: P(transformers | attention is)

MLE:           0.0    # Fails completely
Laplace:       0.083  # Works but penalizes seen n-grams
Add-k (k=0.1): 0.033  # Better balance
Interpolation: 0.005  # Principled fallback
```

---

### 3.5 Evaluation: From Accuracy to Perplexity

Different tasks need different metrics:

#### Lab 3: Accuracy (Classification)
```python
# Test set
test_pos = ["this movie was amazing"]
test_neg = ["this movie was terrible"]

# Predict
def predict_sentiment(sentence, logprior, loglikelihood):
    score = logprior
    for word in sentence.split():
        score += loglikelihood.get((word, 1), 0)
        score -= loglikelihood.get((word, 0), 0)
    return 1 if score > 0 else 0

# Evaluate
correct = 0
total = 0

for sent in test_pos:
    pred = predict_sentiment(sent, logprior, loglikelihood)
    if pred == 1:
        correct += 1
    total += 1

for sent in test_neg:
    pred = predict_sentiment(sent, logprior, loglikelihood)
    if pred == 0:
        correct += 1
    total += 1

accuracy = correct / total  # e.g., 0.995 (99.5%)
```

**Why accuracy works**: Binary decision (positive/negative)

#### Assignment 4: Perplexity (Language Modeling)
```python
# Test sentence
test = "attention is all you need"
test_tokens = ['<s>', 'attention', 'is', 'all', 'you', 'need', '</s>']

# Calculate sentence probability using trigrams
import math

def sentence_probability(tokens, prob_func):
    """P(sentence) = P(w1|<s>,<s>) * P(w2|<s>,w1) * ... """
    log_prob = 0

    for i in range(2, len(tokens)):
        w1 = tokens[i-2]
        w2 = tokens[i-1]
        w3 = tokens[i]

        p = prob_func(w1, w2, w3)

        if p == 0:
            return 0  # Or use smoothing

        log_prob += math.log(p)

    return math.exp(log_prob)

# Perplexity
def perplexity(tokens, prob_func):
    """
    Perplexity = exp(-1/N * sum(log P(wi | context)))
    Lower is better (less "surprised" by test data)
    """
    log_prob_sum = 0
    N = len(tokens) - 2  # Exclude first two tokens (context)

    for i in range(2, len(tokens)):
        w1 = tokens[i-2]
        w2 = tokens[i-1]
        w3 = tokens[i]

        p = prob_func(w1, w2, w3)

        if p == 0:
            return float('inf')  # Infinite perplexity if any P=0

        log_prob_sum += math.log(p)

    perplexity = math.exp(-log_prob_sum / N)
    return perplexity

# Example
test_tokens = ['<s>', '<s>', 'attention', 'is', 'all', 'you', 'need', '</s>']
pp = perplexity(test_tokens, trigram_prob_interpolated)
# pp ≈ 15.2

# Interpretation: On average, the model is as uncertain as if it had to choose
# uniformly from ~15 words at each position
```

**Why perplexity works**: Measures "surprise" (how well model predicts test data)

**Comparison**:

| Metric | Task | Question Asked | Lower is Better? |
|--------|------|----------------|------------------|
| **Accuracy** | Classification | "Did I pick the right class?" | No (higher is better) |
| **Perplexity** | Language Modeling | "How surprised am I by test data?" | Yes |

**Connection**:
```python
# Both measure model quality, but differently:

# Accuracy: Binary correctness
correct = (predicted_class == true_class)

# Perplexity: Continuous "wrongness"
surprise = exp(-log P(test_data))
# If model assigns high probability → low perplexity (good)
# If model assigns low probability → high perplexity (bad)
```

---

### 3.6 Inference: Generating vs Classifying

#### Lab 3: Classification Inference
```python
# Input: Unlabeled sentence
# Output: Class label (0 or 1)

def classify(sentence):
    score = logprior
    for word in sentence.split():
        score += loglikelihood[(word, 1)]
        score -= loglikelihood[(word, 0)]
    return 1 if score > 0 else 0

classify("this movie was amazing")  # → 1 (positive)
```

**Not generative**: Can't produce new sentences.

#### Assignment 4: Generative Inference
```python
# Input: Context (previous n-1 words)
# Output: Next word distribution

def predict_next_word(w1, w2, model, top_k=5):
    """Return top-k most likely next words"""
    candidates = {}

    for word in vocab:
        candidates[word] = model(w1, w2, word)

    # Sort by probability
    sorted_candidates = sorted(candidates.items(),
                              key=lambda x: x[1],
                              reverse=True)

    return sorted_candidates[:top_k]

# Example
predict_next_word("attention", "is", trigram_prob_interpolated, top_k=3)
# [('all', 0.45), ('important', 0.42), ('a', 0.05), ...]
```

**Generative**: Can sample to produce new sentences!

```python
import random

def generate_sentence(model, max_length=20):
    """Generate a sentence using the language model"""
    sentence = ['<s>', '<s>']

    for _ in range(max_length):
        w1, w2 = sentence[-2], sentence[-1]

        # Get probability distribution over next words
        candidates = {}
        for word in vocab:
            candidates[word] = model(w1, w2, word)

        # Normalize to probabilities
        total = sum(candidates.values())
        probs = {w: p/total for w, p in candidates.items()}

        # Sample next word
        words = list(probs.keys())
        probabilities = list(probs.values())
        next_word = random.choices(words, weights=probabilities)[0]

        sentence.append(next_word)

        if next_word == '</s>':
            break

    return ' '.join(sentence[2:-1])  # Remove <s> and </s>

# Generate!
generate_sentence(trigram_prob_interpolated)
# Possible output: "attention is all you need for transformers"
# Another run: "attention is important and amazing"
```

**This is the key difference**: Language models can **create** text, not just classify it.

---

## 4. The Vocabulary Problem: A Recurring Challenge

### 4.1 How Each Method Handles Unknowns

Let's test all methods on: **"this movie was amazng"** (typo) and **"the transformers"** (OOV word)

#### Assignment 1: Prefix Expansion

```python
# Vocab from training: {'this', 'movie', 'was', 'amazing', 'film', 'fantastic', ...}

# Query 1: "amaz" prefix
prefix = "amaz"
candidates = [w for w in vocab if w.startswith(prefix)]
# candidates = ['amazing']  ✓ Works

# Query 2: "transformers" prefix
prefix = "transformers"
candidates = [w for w in vocab if w.startswith(prefix)]
# candidates = []  ✗ Fails (not in training corpus)
```

**Strategy**: No OOV handling - simply returns empty list.

#### Assignment 3: Spell-Check

```python
# Vocab: {'this', 'movie', 'was', 'amazing', 'film', ...}

# Query 1: "amazng" (typo)
typo = "amazng"
candidates_1_edit = edits_one(typo) & valid_words
# After 1 edit: {'amazing'}  ✓ Finds it!

ranked = sorted(candidates_1_edit, key=lambda w: vocab[w], reverse=True)
# ranked = ['amazing']  ✓ Corrected

# Query 2: "transformers" (OOV but spelled correctly)
word = "transformers"
candidates = edits_one(word) & valid_words
# candidates = set()  ✗ No valid neighbors found

# Would need 2+ edits to find any valid word
# might return: ['transfer', 'transforms', 'transformer'] (if in vocab)
```

**Strategy**: Edit distance search - **assumes typo, not truly unknown word**.

#### Lab 5.2: N-grams with `<UNK>`

```python
# Build vocab with frequency threshold
def build_vocab(corpus, min_freq=2):
    counts = Counter()
    for sent in corpus:
        for word in sent:
            counts[word] += 1

    vocab = {w for w, c in counts.items() if c >= min_freq}
    return vocab

# Training corpus:
# "this movie was amazing" (1x)
# "this movie was fantastic" (1x)
# "transformers are amazing" (1x)

corpus = [
    ['this', 'movie', 'was', 'amazing'],
    ['this', 'movie', 'was', 'fantastic'],
    ['transformers', 'are', 'amazing']
]

vocab = build_vocab(corpus, min_freq=2)
# vocab = {'this', 'movie', 'was', 'amazing'}
# (min_freq=2, so 'transformers', 'are', 'fantastic' excluded)

# Replace OOV words with <UNK> during training
def replace_oov(tokens, vocab):
    return ['<UNK>' if w not in vocab else w for w in tokens]

train_processed = [replace_oov(sent, vocab) for sent in corpus]
# [
#   ['this', 'movie', 'was', 'amazing'],
#   ['this', 'movie', 'was', '<UNK>'],        # 'fantastic' → <UNK>
#   ['<UNK>', '<UNK>', 'amazing']             # 'transformers', 'are' → <UNK>
# ]

# Now build n-gram model with <UNK>
# ...

# At test time:
test = "the transformers are amazing"
test_tokens = replace_oov(test.split(), vocab)
# ['<UNK>', '<UNK>', '<UNK>', 'amazing']

# Calculate probability
# P(test) = P(<UNK>|<s>) * P(<UNK>|<s>,<UNK>) * P(<UNK>|<UNK>,<UNK>) * P(amazing|<UNK>,<UNK>)
```

**Strategy**: Open vocabulary - treat all unknowns as same token `<UNK>`.

**Why this works**:
- Model learns P(`<UNK>` | context) from training data
- At test time, any OOV word gets probability of `<UNK>`
- **Doesn't break** perplexity calculation (no P=0)

#### Summary: Spell-Check vs `<UNK>`

```python
# Typo: "amazng" → "amazing"

# Spell-check approach:
# 1. Generate edit candidates
# 2. Filter to valid words
# 3. Rank by P(word)
# Assumption: User MEANT a known word

# Language model approach:
# 1. Check if in vocab
# 2. If not → treat as <UNK>
# 3. Use P(<UNK>) from training
# Assumption: Unknown words exist and have stable probability
```

**When to use each**:
- **Spell-check**: User input (emails, search queries)
- **`<UNK>`**: Language modeling (perplexity, generation)

---

### 4.2 The Impact on Perplexity

```python
# Test sentence: "attention is all you need for transformers"
# Assume "transformers" is OOV

# Without <UNK> (MLE):
test = ['<s>', 'attention', 'is', 'all', 'you', 'need', 'for', 'transformers', '</s>']

for i in range(2, len(test)):
    p = trigram_prob_mle(test[i-2], test[i-1], test[i])
    # When i=7 (word='transformers'):
    # p = P(transformers | for, need) = 0/1 = 0.0  ✗

perplexity = float('inf')  # Division by log(0)

# With <UNK>:
vocab_with_unk = vocab | {'<UNK>'}

def replace_oov_token(word, vocab):
    return word if word in vocab else '<UNK>'

test_processed = [replace_oov_token(w, vocab) for w in test]
# ['<s>', 'attention', 'is', 'all', 'you', 'need', 'for', '<UNK>', '</s>']

# Now:
p = trigram_prob_mle(test_processed[i-2], test_processed[i-1], test_processed[i])
# p = P(<UNK> | for, need) = 2/5 = 0.4  ✓ (if we saw <UNK> in that context)

perplexity ≈ 12.5  # Finite!
```

**Key insight**: `<UNK>` is essential for **fair evaluation** across models with different vocabularies.

---

## 5. Connecting to Formal Language Model Theory (L05)

### 5.1 What You've Already Implemented

#### Chain Rule of Probability

**The theory** (from L05 slides):

$$P(\text{sentence}) = P(w_1, w_2, \ldots, w_n) = \prod_{i=1}^n P(w_i | w_1, \ldots, w_{i-1})$$

**What you implemented** (Assignment 4):

```python
def sentence_probability(tokens):
    """P(sentence) = product of P(wi | context)"""
    prob = 1.0

    for i in range(2, len(tokens)):
        w1, w2, w3 = tokens[i-2], tokens[i-1], tokens[i]
        prob *= trigram_prob(w1, w2, w3)  # P(w3 | w1, w2)

    return prob

# Example:
# P("attention is all") = P(attention|<s>,<s>) * P(is|<s>,attention) * P(all|attention,is)
```

**You've been using the chain rule all along!**

#### Markov Assumption

**The theory** (from L05 slides):

$$P(w_i | w_1, \ldots, w_{i-1}) \approx P(w_i | w_{i-n+1}, \ldots, w_{i-1})$$

"Assume the probability of a word depends only on the previous n-1 words"

**What you implemented**:

```python
# Full history (intractable):
# P(all | <s>, attention, is)

# Trigram approximation (n=3):
# P(all | attention, is)  ✓ You computed this!

# The assumption:
# P(w3 | w1, w2) ≈ P(w3 | <s>, w1, w2)
# "Ignore everything before w1, w2"
```

**Why it works**: Most dependencies are local ("attention is all" vs "the quick brown fox jumps over the lazy dog and attention is all")

#### Maximum Likelihood Estimation (MLE)

**The theory**:

$$P(w_i | w_{i-1}) = \frac{\text{count}(w_{i-1}, w_i)}{\text{count}(w_{i-1})}$$

**What you implemented**:

```python
# Assignment 1:
P(word) = count(word) / total_words

# Assignment 4:
P(w3 | w1, w2) = count(w1, w2, w3) / count(w1, w2)
```

**This IS maximum likelihood estimation!**

---

### 5.2 New Theoretical Concepts from L05

#### 5.2.1 Intrinsic vs Extrinsic Evaluation

**Intrinsic**: Evaluate the model in isolation (perplexity)

```python
# What you did in Assignment 4:
test_sentences = [...]
for sent in test_sentences:
    pp = perplexity(sent, model)
    print(f"Perplexity: {pp}")

# Average perplexity across test set
avg_pp = sum(perplexities) / len(perplexities)
# Lower = better
```

**Extrinsic**: Evaluate the model on a downstream task

```python
# Use LM for spell-checking (Assignment 3 + Assignment 4):

def spell_check_with_lm(sentence, vocab, model):
    """Use language model to pick best correction"""
    corrected = []

    for i, word in enumerate(sentence):
        if word not in vocab:
            # Generate candidates
            candidates = edits_one(word) & vocab

            # Rank by language model probability
            if i >= 2:
                w1, w2 = sentence[i-2], sentence[i-1]
                scores = {c: model(w1, w2, c) for c in candidates}
            else:
                scores = {c: unigram_prob(c) for c in candidates}

            best = max(scores, key=scores.get)
            corrected.append(best)
        else:
            corrected.append(word)

    return corrected

# Test
typo_sentence = ['this', 'movie', 'was', 'amazng']
corrected = spell_check_with_lm(typo_sentence, vocab, trigram_prob_interpolated)
# corrected = ['this', 'movie', 'was', 'amazing']  ✓

# Measure: How many typos did we fix? (extrinsic metric)
```

**Use LM for autocomplete (Assignment 1 + Assignment 4)**:

```python
def autocomplete_with_lm(prefix, context, model, vocab, top_k=5):
    """Autocomplete using n-gram LM instead of frequency"""
    # Get all words starting with prefix
    candidates = [w for w in vocab if w.startswith(prefix)]

    if len(context) >= 2:
        w1, w2 = context[-2], context[-1]
        scores = {c: model(w1, w2, c) for c in candidates}
    else:
        scores = {c: unigram_prob(c) for c in candidates}

    ranked = sorted(scores.items(), key=lambda x: x[1], reverse=True)
    return [word for word, prob in ranked[:top_k]]

# Example:
context = ['attention', 'is']
prefix = 'al'

# Old method (Assignment 1):
candidates = ['all', 'also', 'always']
ranked_by_frequency = sorted(candidates, key=lambda w: count(w), reverse=True)
# Ignores context!

# New method (with LM):
ranked_by_context = autocomplete_with_lm(prefix, context, model, vocab)
# ['all', 'also', 'always'] but ranked by P(word | attention, is)
# Much better!
```

**Key insight**: Language models **improve** your earlier tasks!

#### 5.2.2 Smoothing as Probability Mass Redistribution

**Visual example**:

```python
# Original counts (MLE):
# Context: "attention is"
counts = {
    'all': 1,
    'important': 1,
    # All other words: 0
}

# MLE probabilities:
P_mle = {
    'all': 1/2 = 0.5,
    'important': 1/2 = 0.5,
    'the': 0/2 = 0.0,
    'a': 0/2 = 0.0,
    # ...
}

# Total probability mass = 1.0
# Distributed over 2 words (all, important)

# Laplace smoothing (V=10):
P_laplace = {
    'all': (1+1) / (2+10) = 2/12 ≈ 0.167,
    'important': (1+1) / (2+10) = 2/12 ≈ 0.167,
    'the': (0+1) / (2+10) = 1/12 ≈ 0.083,
    'a': (0+1) / (2+10) = 1/12 ≈ 0.083,
    # ...
}

# Total probability mass still = 1.0
# But now distributed over 10 words

# "Stolen" from seen words:
stolen_from_all = 0.5 - 0.167 = 0.333
stolen_from_important = 0.5 - 0.167 = 0.333
total_stolen = 0.666

# Given to unseen words:
given_to_the = 0.083
given_to_a = 0.083
# ... (8 unseen words)
total_given = 8 * 0.083 = 0.664 ≈ 0.666  ✓ (rounding)
```

**L05 will visualize this**: Smoothing = "steal from the rich (seen), give to the poor (unseen)"

#### 5.2.3 Why Perplexity is "Branching Factor"

**Intuition**:

```python
# Model 1: Uniform distribution over V=100 words
P(any word) = 1/100

perplexity = exp(-sum(log(1/100)) / N)
          = exp(-N * log(1/100) / N)
          = exp(-log(1/100))
          = exp(log(100))
          = 100

# Interpretation: "Model is as confused as if choosing uniformly from 100 words"

# Model 2: Deterministic (always predicts correctly)
P(correct word) = 1.0

perplexity = exp(-log(1))
          = exp(0)
          = 1

# Interpretation: "Model always knows the answer (1 choice)"
```

**Your trigram model**:

```python
test = "attention is all you need"
pp = 15.2

# Interpretation: "On average, at each position, the model is as uncertain as
#                 if choosing uniformly from ~15 words"
```

**L05 will formalize this**: Perplexity = weighted average branching factor

---

### 5.3 The Path from N-grams to Transformers

L05 will preview where this is going:

```python
# N-gram LM (what you built):
P(word | w1, w2) = count(w1, w2, word) / count(w1, w2)

# Problem 1: Fixed context window (trigram = only 2 words of context)
# Problem 2: Data sparsity (need smoothing because most trigrams unseen)
# Problem 3: No generalization ("cat sat" vs "dog sat" treated independently)

# Neural LM (future):
P(word | context) = softmax(f(context, word; θ))
# where f is a neural network with parameters θ

# Transformer LM (GPT, etc.):
P(word | entire sentence so far) = softmax(Transformer(sentence; θ))

# Advantages:
# 1. Unlimited context (attention mechanism)
# 2. No sparsity (distributed representations)
# 3. Generalization (learns "sat" takes subjects, whether cat or dog)
```

**But the framework is the same**:

```python
# All language models answer:
# P(next word | context)

# What changes:
# - How we represent context (n-grams → embeddings)
# - How we estimate probabilities (counts → neural networks)
# - How much context we use (2 words → entire document)
```

---

## 6. Study Questions for L05 Preparation

Answer these using your assignment code:

### 6.1 Connecting Concepts

**Q1**: Look at your Assignment 1 autocomplete. Is it a unigram language model? Why or why not?

<details>
<summary>Answer</summary>

Yes! Assignment 1 computes:
```python
P(word) = count(word) / total_words
```

This is the definition of a unigram language model. However, it's missing:
- Sentence boundaries (`<s>`, `</s>`)
- Proper probability normalization for generation
- Evaluation metrics (perplexity)

But at its core, ranking by frequency = ranking by unigram probability.
</details>

**Q2**: Your Lab 3 Naive Bayes classifier uses:
$$P(\text{tweet}|\text{class}) = \prod P(\text{word}|\text{class})$$

How is this similar to an n-gram LM? How is it different?

<details>
<summary>Answer</summary>

**Similar**: Both use the product of conditional probabilities:
- Naive Bayes: $\prod P(w_i|\text{class})$
- N-gram LM: $\prod P(w_i|w_{i-n+1}, \ldots, w_{i-1})$

**Different conditioning**:
- Naive Bayes: Conditions on document class (global context)
- N-gram: Conditions on previous n-1 words (local context)

**Different independence assumptions**:
- Naive Bayes: Words are independent given class
- N-gram: Each word depends only on previous n-1 words

Both are **bag-of-words** (Naive Bayes) vs **sequence models** (N-gram).
</details>

**Q3**: Could you improve your Assignment 3 spell-checker using your Assignment 4 language model? How?

<details>
<summary>Answer</summary>

Yes! Instead of ranking candidates by unigram frequency:

```python
# Old (Assignment 3):
ranked = sorted(candidates, key=lambda w: count(w), reverse=True)

# New (Assignment 3 + 4):
def rank_with_context(candidates, context, model):
    if len(context) >= 2:
        scores = {c: model(context[-2], context[-1], c) for c in candidates}
    else:
        scores = {c: unigram_prob(c) for c in candidates}
    return sorted(scores, key=scores.get, reverse=True)

# Example:
sentence = ['this', 'movie', 'was', 'amazng']
context = ['this', 'movie', 'was']
candidates = ['amazing', 'amazon', 'amassing']  # all 1 edit away

# Old ranking: amazing (most frequent)
# New ranking: amazing (most likely after "movie was")
```

This is **context-aware spell-checking**!
</details>

### 6.2 Smoothing Intuition

**Q4**: You implemented Laplace, Add-k, and Interpolation smoothing. When should you use each?

<details>
<summary>Answer</summary>

**Laplace (Add-1)**:
- Simplest to implement
- Works for small vocabularies
- **Downside**: Over-penalizes seen n-grams
- Use when: Quick baseline, small V

**Add-k (k < 1)**:
- Less penalty than Laplace
- **Downside**: Need to tune k (hyperparameter)
- Use when: Have validation set to tune k

**Interpolation**:
- Principled fallback (trigram → bigram → unigram)
- **Downside**: Need to tune λ1, λ2, λ3
- **Upside**: Best performance
- Use when: Production systems, want best quality

**General rule**: Start with Laplace (baseline), move to interpolation (best quality).
</details>

**Q5**: Why does Laplace smoothing hurt performance on seen n-grams?

<details>
<summary>Answer</summary>

```python
# Example: "attention is all" seen 10 times in training
# Context "attention is" appears 20 times

# MLE:
P_mle(all | attention is) = 10/20 = 0.5

# Laplace (V=1000):
P_laplace(all | attention is) = (10+1) / (20+1000) = 11/1020 ≈ 0.011

# The probability dropped from 0.5 to 0.011!
```

**Why**: Adding 1 to numerator (+1) is tiny compared to adding V to denominator (+1000).

**Intuition**: We're giving probability mass to 1000 unseen words, so we have to "steal" it from the seen words.

**Trade-off**: Better unseen coverage, worse seen accuracy.
</details>

### 6.3 Perplexity

**Q6**: Your model has perplexity 50 on test set A and perplexity 100 on test set B. What does this mean?

<details>
<summary>Answer</summary>

**Test set A (PP=50)**:
- On average, model is as uncertain as choosing uniformly from 50 words
- Model predicts this test set better
- Text is more similar to training data

**Test set B (PP=100)**:
- Model is twice as uncertain (100 vs 50)
- Text is less similar to training data
- Model performs worse

**Lower perplexity = better model (or easier test set)**
</details>

**Q7**: You calculate perplexity on two test sentences:
- Sentence 1: "this movie was amazing" → PP = 5
- Sentence 2: "the transformers are incredible" → PP = ∞

What went wrong?

<details>
<summary>Answer</summary>

**Infinite perplexity** means the model assigned P=0 to some word.

Likely causes:
1. **OOV word**: "transformers" not in training vocabulary
   - Solution: Replace with `<UNK>` during training and test

2. **Unseen n-gram**: Even if all words are in vocab, the specific trigram might be unseen
   - Solution: Use smoothing (interpolation, backoff)

3. **No smoothing**: Using pure MLE with no fallback
   - Solution: Always smooth!

**Proper preprocessing**:
```python
# Before calculating perplexity:
1. Build vocab from training set
2. Replace OOV words with <UNK> in training
3. Replace OOV words with <UNK> in test
4. Use smoothing (never assign P=0)
```
</details>

### 6.4 The Vocabulary Problem

**Q8**: When should you use spell-checking (edit distance) vs `<UNK>` token?

<details>
<summary>Answer</summary>

**Spell-checking (edit distance)**:
- **Assumption**: User made a typo
- **Use case**: User input (search, emails, forms)
- **Goal**: Correct the error
- **Example**: "transformrs" → "transformers"

**`<UNK>` token**:
- **Assumption**: Word is truly unknown but valid
- **Use case**: Language modeling (perplexity, generation)
- **Goal**: Handle gracefully without breaking
- **Example**: "Anthropic" (company name) → `<UNK>` if not in vocab

**Rule of thumb**:
- If you want to **fix** the input → spell-check
- If you want to **model** the input → `<UNK>`
</details>

**Q9**: You build vocab by keeping words with freq ≥ 2. Is this good for:
- a) A small training corpus (1000 sentences)?
- b) A large training corpus (1M sentences)?

<details>
<summary>Answer</summary>

**Small corpus (1000 sentences)**:
- Many valid words appear only once
- Threshold of 2 might exclude 50% of words
- **Result**: Too many `<UNK>`, lose information
- **Better**: Lower threshold (freq ≥ 1) or top-N vocab

**Large corpus (1M sentences)**:
- Freq=1 words are likely typos, rare names, etc.
- Threshold of 2 is reasonable
- **Result**: Good balance
- **Even better**: Higher threshold (freq ≥ 5) or top-50K words

**Trade-off**:
- High threshold → small vocab → more `<UNK>` → higher perplexity
- Low threshold → large vocab → sparse n-gram counts → need more smoothing
</details>

---

## 7. Visual Summary: The Complete Arc

```
Assignment 1: Word Frequencies
┌─────────────────────────────────┐
│ P(word) = count(word) / total   │
│ Context: None                   │
│ Task: Autocomplete (prefix)     │
└────────────┬────────────────────┘
             │
             │ "What if we condition on something?"
             ▼
┌────────────────────────────────────────────┐
│          Lab 3: Naive Bayes                │
│  P(word|class) = count(word,class) / ...   │
│  Context: Document class                   │
│  Task: Sentiment classification            │
└────────────┬───────────────────────────────┘
             │
             │ "What if context is previous words?"
             ▼
┌────────────────────────────────────────────┐
│       Lab 5.1: N-gram Preprocessing        │
│  Extract: (w1, w2, w3) from sentences      │
│  Add: <s>, </s> boundaries                 │
│  Context: Previous n-1 words               │
└────────────┬───────────────────────────────┘
             │
             │ "What about rare words?"
             ▼
┌────────────────────────────────────────────┐
│       Lab 5.2: OOV & Smoothing             │
│  Vocab: Top-N or freq threshold            │
│  OOV: Replace with <UNK>                   │
│  Smoothing: Laplace, Add-k, Interpolation  │
└────────────┬───────────────────────────────┘
             │
             │ "How do we estimate & evaluate?"
             ▼
┌────────────────────────────────────────────┐
│      Assignment 4: Language Modeling       │
│  P(w3|w1,w2) = count(w1,w2,w3)/count(w1,w2)│
│  Evaluation: Perplexity                    │
│  Inference: Next-word prediction           │
└────────────┬───────────────────────────────┘
             │
             │ "What's the theory?"
             ▼
┌────────────────────────────────────────────┐
│         L05: LM Theory                     │
│  - Chain rule of probability               │
│  - Markov assumption                       │
│  - MLE formalization                       │
│  - Intrinsic vs extrinsic eval             │
│  - Preview: Neural LMs                     │
└────────────┬───────────────────────────────┘
             │
             │ "What comes after n-grams?"
             ▼
┌────────────────────────────────────────────┐
│      Future: Neural LMs, Transformers      │
│  P(word|context) = softmax(NN(context))    │
│  Context: Entire sequence                  │
│  No sparsity, unlimited context            │
└────────────────────────────────────────────┘
```

---

## 8. Conclusion: One Framework, Many Techniques

This paper demonstrated that the NLP curriculum is not a collection of disconnected techniques, but a coherent progression toward the same goal: **predicting the next word**.

**What stays constant**:
- **Core idea**: Estimate $P(\text{word}|\text{context})$
- **Method**: Count occurrences in training data
- **Evaluation**: Measure quality on test data
- **The ML pipeline**: Data prep → Features → Training → Evaluation → Inference

**What evolves**:
- **Context definition**: None → Class → Edits → Sequential history
- **Context window**: 0 words → Full document → n-1 words → (eventually) infinite
- **Handling unknowns**: Ignore → Smooth → `<UNK>` token
- **Evaluation metric**: None → Accuracy → Perplexity
- **Capability**: Retrieval → Classification → Generation

**The unified view**:

Every assignment built a component of a language model:
- **Assignment 1**: Unigram probabilities (foundation)
- **Lab 3**: Conditional probabilities (independence assumption)
- **Assignment 3**: Probability-based ranking (noisy channel)
- **Assignment 4**: Sequential probabilities (Markov assumption)

**L05 will formalize** what you've already implemented:
- Chain rule ✓ (you used it)
- Markov assumption ✓ (you applied it)
- MLE ✓ (you computed it)
- Smoothing ✓ (you tried 3 variants)
- Perplexity ✓ (you calculated it)

**What comes next**: Replace counting with learning. Neural language models use the same framework (maximize $P(\text{test data})$), but:
- Counts → Neural network weights
- N-gram context → Learned representations (embeddings)
- Fixed window → Attention (transformers)

But the question remains the same: **"What word comes next?"**

Your L05 lecture will show you've been answering this question all semester. You just didn't know it was called a "language model."

---

## Appendix: Quick Reference Tables

### A.1 Probability Formulas Across Topics

| Topic | Formula | Interpretation |
|-------|---------|----------------|
| Assignment 1 | $P(w) = \frac{C(w)}{N}$ | Unigram probability |
| Lab 3 | $P(w\|c) = \frac{C(w,c) + 1}{C(c) + V}$ | Class-conditional (Laplace) |
| Assignment 4 (MLE) | $P(w_3\|w_1,w_2) = \frac{C(w_1,w_2,w_3)}{C(w_1,w_2)}$ | Trigram probability |
| Assignment 4 (Laplace) | $P(w_3\|w_1,w_2) = \frac{C(w_1,w_2,w_3) + 1}{C(w_1,w_2) + V}$ | Smoothed trigram |
| Assignment 4 (Interpolation) | $P = \lambda_1 P_{\text{uni}} + \lambda_2 P_{\text{bi}} + \lambda_3 P_{\text{tri}}$ | Weighted combination |

### A.2 Data Prep Comparison

| Step | Assignment 1 | Lab 3 | Assignment 4 |
|------|-------------|-------|--------------|
| Lowercase | ✓ | ✓ | ✓ |
| Remove punctuation | ✓ | ✓ | ✓ |
| Tokenization | `.split()` | Regex | NLTK/`.split()` |
| Special handling | None | @mentions, hashtags | `<s>`, `</s>` |
| OOV handling | Ignore | Laplace smoothing | `<UNK>` token |

### A.3 When to Use Each Technique

| Task | Best Method | Why |
|------|------------|-----|
| Autocomplete (no context) | Assignment 1 (Unigram) | Fast, simple |
| Autocomplete (with context) | Assignment 4 (Trigram) | Uses previous words |
| Sentiment analysis | Lab 3 (Naive Bayes) | Optimized for classification |
| Spell-check | Assignment 3 (Edit distance) | Assumes typo |
| Text generation | Assignment 4 (LM) | Generative model |
| Perplexity evaluation | Assignment 4 with smoothing | Needs non-zero probs |

---

**End of Paper**

Total running example instances: 47+ code blocks tracing "attention is all you need" and movie review corpus across all topics.
