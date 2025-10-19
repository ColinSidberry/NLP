import re
from collections import Counter
import numpy as np
import pandas as pd

#@title Q1 Process Data

def process_data(file_name):
    """
    Input:
        A file_name which is found in your current directory. You just have to read it in.
    Output:
        words: a dictionary where keys are all the processed lowercase words and the
               values are the frequency that it occurs in the corpus (text file you read).
    """
    words = {}  # return this variable correctly

    # Open the file, read its contents into a string variable
    with open(file_name, 'r', encoding='utf-8') as f:
        data = f.read()

    # Convert all letters to lower case
    lower_case_data = data.lower()

    # Extract words and count their occurrences
    # Use re.findall(r'\w+', lower_case_data) to get all words
    word_list = re.findall(r'\w+', lower_case_data)

    # Use Counter to count word frequencies
    word_counter = Counter(word_list)
    words = dict(word_counter)

    return words

#@title Q2: Probable Substitutes

def probable_substitutes(word, probs, maxret = 10):
    """
    Determine the most probable words for a misspelled string that are up to TWO edits away.
    The edits that are possible are:

        * delete_letter: removing a character
        * switch_letters: switching two adjacent characters
        * replace_letter: replacing one character by another different one
        * insert_letter: inserting a character

    There may be fewer but no more than maxret words.

    Input:
        word - The misspelled word
        probs - A dictionary of word --> frequency
        maxret - Maximum number of words to return
    Returns:
        List of tuples: [(word1, prob1), (word2, prob2), ...]
        Ordered by highest frequency first
    """

    def delete_letter(word):
        """Generate all strings with one character deleted."""
        splits = [(word[:i], word[i:]) for i in range(len(word) + 1)]
        deletes = [L + R[1:] for L, R in splits if R]
        return deletes

    def switch_letters(word):
        """Generate all strings with two adjacent characters swapped."""
        splits = [(word[:i], word[i:]) for i in range(len(word) + 1)]
        switches = [L + R[1] + R[0] + R[2:] for L, R in splits if len(R) > 1]
        return switches

    def replace_letter(word):
        """Generate all strings with one character replaced by a-z."""
        letters = 'abcdefghijklmnopqrstuvwxyz'
        splits = [(word[:i], word[i:]) for i in range(len(word) + 1)]
        replaces = [L + c + R[1:] for L, R in splits if R for c in letters]
        return replaces

    def insert_letter(word):
        """Generate all strings with one character from a-z inserted."""
        letters = 'abcdefghijklmnopqrstuvwxyz'
        splits = [(word[:i], word[i:]) for i in range(len(word) + 1)]
        inserts = [L + c + R for L, R in splits for c in letters]
        return inserts

    # Generate all words 1 edit away
    edit_one = set()
    edit_one.update(delete_letter(word))
    edit_one.update(switch_letters(word))
    edit_one.update(replace_letter(word))
    edit_one.update(insert_letter(word))

    # Generate all words 2 edits away
    edit_two = set()
    for w in edit_one:
        edit_two.update(delete_letter(w))
        edit_two.update(switch_letters(w))
        edit_two.update(replace_letter(w))
        edit_two.update(insert_letter(w))

    # Combine edit_one and edit_two
    all_edits = edit_one.union(edit_two)

    # Filter: keep only words that exist in probs
    candidates = [w for w in all_edits if w in probs]

    # Sort by probability (descending) and return top maxret
    sorted_candidates = sorted(candidates, key=lambda w: probs[w], reverse=True)

    return [(w, probs[w]) for w in sorted_candidates[:maxret]]


#@title Q3: Minimum Edit Distance

def min_edit_distance(source, target, ins_cost = 1,
                      del_cost = 1, rep_cost = 2):
    '''
    Compute minimum edit distance using dynamic programming.

    Input:
        source: starting string
        target: ending string
        ins_cost: integer representing insert cost
        del_cost: integer representing delete cost
        rep_cost: integer representing replace cost
    Output:
        D: matrix of size (len(source)+1, len(target)+1) with minimum edit distances
        med: the minimum edit distance (D[-1][-1])
    '''

    # Get lengths
    m = len(source)
    n = len(target)

    # Initialize matrix D with zeros
    D = np.zeros((m+1, n+1))

    # Initialize first column (deleting all characters from source)
    for i in range(m+1):
        D[i][0] = i * del_cost

    # Initialize first row (inserting all characters from target)
    for j in range(n+1):
        D[0][j] = j * ins_cost

    # Fill the matrix using dynamic programming
    for i in range(1, m+1):
        for j in range(1, n+1):
            # Check if characters match
            if source[i-1] == target[j-1]:
                # Match: copy diagonal cost (no operation needed)
                D[i][j] = D[i-1][j-1]
            else:
                # No match: take minimum of three operations
                delete_cost = D[i-1][j] + del_cost      # DELETE from source
                insert_cost = D[i][j-1] + ins_cost      # INSERT to match target
                replace_cost = D[i-1][j-1] + rep_cost   # REPLACE character

                D[i][j] = min(delete_cost, insert_cost, replace_cost)

    # Extract minimum edit distance (bottom-right cell)
    med = D[m][n]

    return D, med