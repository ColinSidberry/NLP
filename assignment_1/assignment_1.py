import re
from collections import Counter
import streamlit as st
from st_keyup import st_keyup

def read_vocabulary(filename):
    """
    Reads a file and returns a list of words.
    Args:
    filename: The name of the file to read.
    Returns:
    A list of words.
    """
    with open(filename, "r") as f:
        text = f.read().lower()
    # Remove punctuation/digits (we might want to keep apostrophes but opting for simplicity)
    text = re.sub(r"[^a-z\s]", "", text)
    words = text.split()
    counter = Counter(words)

    # Sort by frequency (most common first)
    vocab = [word for word, _ in counter.most_common()]
    return vocab

def process_data(vocab):
    """
    Builds any data structure or model from a list of words.
    Args:
    words: A list of words.
    Returns:
    Any_data_structure_you_like
    """
    return vocab

def autocomplete_word(prefix, vocab):
    """
    Returns a list of words starting with the given prefix. This list
    is sorted in order of the frequency (probability) of the words.
    Args:
    prefix: The prefix to search for.
    model_or_data_structure: model or data, considering the frequency
    of word occurrence.
    Returns:
    A list of words starting with the given prefix.
    """
    results = [word for word in vocab if word.startswith(prefix)]
    return results[:10]  # top 10

def main():
    """
    The main function for the autocomplete app.
    """
    # Notice value updates after every key press
    st.title("Autocomplete App")
    vocab = read_vocabulary("shakespeare-edit.txt")
    vocab = process_data(vocab)
    query = st_keyup("Enter a value", debounce=500, key="0")
    suggestions = autocomplete_word(query, vocab)
    st.write(suggestions)

main()

# Run Notes:
# streamlit run assignment_1.py


#---------------------------------
# Test Results:
# prefix: the
# suggestions: ["the","thee","they","then","their","them","there","these","therefore","theres"]

# prefix: cat
# suggestions: ["catesby","catch","cat","cato","catching","cattle","cats","caterpillars","catastrophe","catalogue"]

# prefix: ' ' (empty string)
# suggestions: ["the","and","i","to","of","a","you","my","in","that"]


