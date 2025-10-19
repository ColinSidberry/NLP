# NLP Assignments Repository

Source of truth for all Northeastern NLP course assignments, including Jupyter notebooks, datasets, and dependencies.

## Overview

This repository is part of a three-repository system for interactive NLP assignment viewing:

```
┌─────────────────────────────────────────┐
│  nlp-assignments (THIS REPO)            │
│  Single source of truth                 │
│  ├── assignment_1/                      │
│  │   ├── assignment_1.ipynb             │
│  │   ├── requirements.txt               │
│  │   └── shakespeare-edit.txt           │
│  └── assignment_2/                      │
└─────────────────┬───────────────────────┘
                  │
    ┌─────────────┴─────────────┐
    ▼                           ▼
Frontend fetches              Backend uses
notebooks from GitHub         requirements.txt
    │                           │
    ▼                           ▼
┌──────────────┐          ┌──────────────┐
│ Frontend     │◄────────►│ Backend      │
│ Viewer       │ WebSocket│ Runtimes     │
└──────────────┘          └──────────────┘
```

## Architecture

### Three-Repository System

| Repository | Role | Technology |
|------------|------|------------|
| **[nlp-assignments](https://github.com/YOUR_USERNAME/nlp-assignments)** (this repo) | Stores notebooks, data files, and dependencies | Jupyter notebooks, Python |
| **[nlp-assignment-viewer](https://github.com/YOUR_USERNAME/nlp-assignment-viewer)** | Interactive web interface for viewing and running notebooks | React, Vite, Thebe, Vercel |
| **[nlp-assignment-runtimes](https://github.com/YOUR_USERNAME/nlp-assignment-runtimes)** | Isolated Python execution environments for each assignment | Docker, Jupyter Kernel Gateway, Cloud Run |

## Repository Structure

```
nlp-assignments/
├── README.md
├── assignment_1/
│   ├── assignment_1.ipynb          # Main notebook
│   ├── requirements.txt            # Python dependencies (scikit-learn, pandas)
│   └── shakespeare-edit.txt        # Training data
├── assignment_2/
│   ├── assignment_2.ipynb
│   ├── requirements.txt
│   └── twitter_data.pkl
├── assignment_3/
│   ├── assignment_3.ipynb
│   ├── requirements.txt
│   └── shakespeare-edit.txt
└── assignment_4/
    ├── assignment_4.ipynb
    ├── requirements.txt
    └── corpus.txt
```

## Role in the System

This repository serves as the **single source of truth** for all assignment content:

### 1. Notebook Storage
- Contains Jupyter notebooks with narrative structure and code cells
- Frontend fetches notebooks directly from GitHub via raw URLs
- Enables version control and easy updates

### 2. Data Files
- Stores training datasets (shakespeare-edit.txt, twitter_data.pkl, etc.)
- Notebooks reference data via GitHub raw URLs
- No duplication across systems

### 3. Dependency Specification
- Each assignment includes `requirements.txt` with Python package versions
- Backend runtimes use these to build isolated Docker environments
- Ensures reproducible execution environments

## Workflow: Adding a New Assignment

### 1. Create Notebook
Develop the assignment notebook locally with:
- Narrative structure explaining concepts
- Code cells with solutions
- Markdown documentation
- Data exploration and visualization

### 2. Prepare Files
```bash
cd nlp-assignments/assignment_X
# Ensure you have:
# - assignment_X.ipynb
# - requirements.txt
# - data files (if needed)
```

### 3. Push to GitHub
```bash
git add assignment_X/
git commit -m "Add assignment X: [Title]"
git push origin main
```

### 4. Update Backend Runtime
Create a new Docker environment in `nlp-assignment-runtimes`:
```bash
# In nlp-assignment-runtimes repo
./scripts/new-assignment.sh X assignment-name
# Copy requirements.txt from this repo
cp ../nlp-assignments/assignment_X/requirements.txt assignment-X-name/
git push  # Triggers CI/CD build
```

### 5. Deploy Backend
```bash
gcloud run deploy assignment-X-runtime \
  --image ghcr.io/YOUR_USERNAME/nlp-assignment-runtimes/assignment-X-runtime:latest \
  --region us-west2 \
  --allow-unauthenticated
```

### 6. Update Frontend Configuration
Add assignment metadata to `nlp-assignment-viewer/src/config/assignments.js`:
```javascript
'assignment-x-slug': {
  id: 'assignment_X',
  title: 'Assignment Title',
  notebookUrl: 'https://raw.githubusercontent.com/YOUR_USERNAME/nlp-assignments/main/assignment_X/assignment_X.ipynb',
  kernelUrl: 'https://assignment-X-runtime-xyz.run.app',
  metadata: { /* ... */ }
}
```

## Assignment Index

|Training Goal        |Assignment            | Data Prep | Feature Extraction | Model Training | Evaluation | Inference | Training Text |
|---------------------|----------------------|-----------|--------------------|--------------------|------------|-----------|---------------|
|Prefix Expansion     |[assignment_1.ipynb](assignment_1/assignment_1.ipynb)| load, lowercase, remove punctuation | tokenization <br> `.split()` | `Counter` <br> frequency-sorted vocab | | `autocomplete_word` <br> prefix matching | shakespeare-edit.txt |
|Sentiment Analysis (Binary - Naive Bayes)|[Lab 3](lab-3-naive-bayes/Lab_3_Twitter_Sentiment_with_Naive_Bayes.ipynb)| `twitter_samples.strings` <br> `process_tweet` <br> train/test split | `count_tweets` <br> freqs dictionary | `train_naive_bayes` <br> logprior + loglikelihood | `test_naive_bayes` <br> 99.5% accuracy | `naive_bayes_predict` | Twitter samples (positive_tweets.json, negative_tweets.json) |
|Sentiment Analysis (Binary - Neural Network)|[Assignment 2](assignment_2/assignment2_dev.ipynb)| load twitter_data.pkl | `extract_features` <br> bag-of-words vectors | Q1-Q4: forward pass, backprop, gradient descent <br> learn W₁, b₁, W₂, b₂ | accuracy, confusion matrix, hyperparameter tuning | `forward_propagation` <br> sentiment score | twitter_data.pkl (labeled tweets) |
|Spell-Check (Edit Distance)|[Assignment 3](assignment_3/assignment_3.ipynb)| Q1: `process_data` <br> word frequency dict | | word frequency dict | | Q2: `probable_substitutes` (1-2 edits away, ranked by frequency) <br> Q3: `min_edit_distance` (dynamic programming) | shakespeare-edit.txt |
|Spell-Check/Autocorrect|[Lab 4](lab-4/Lab_4_Vocabulary_and_Candidate_Creation.ipynb)| load corpus <br> lowercase normalization | regex tokenization | `Counter` <br> valid words dictionary | | check if word in vocab <br> edit operations (delete, insert, replace, switch) <br> candidate filtering | Clean text corpus (email examples) |
|N-gram Preprocessing|[Lab 5.1](5/lab_5_1_ngrams_processing.ipynb)| lowercase <br> remove special chars <br> sentence split | NLTK `word_tokenize` <br> add `<s>` `</s>` markers | sliding window n-gram extraction <br> n-gram prefix extraction | | n-gram probability lookup | Text corpus |
|OOV & Smoothing|[Lab 5.2](5/lab_5_2_oov_smoothing.ipynb)| build vocabulary (freq threshold or top-M) <br> replace OOV with `<UNK>` | n-gram counts with `<UNK>` | Laplace/Add-k smoothing <br> back-off (λ discount) <br> interpolation (λ₁, λ₂, λ₃) | perplexity on test set | smoothed probability calculation | Text corpus |
|Language Model Building|[Lab 5.3](5/lab_5_3_building_language_model.ipynb)| use preprocessed n-grams from Lab 5.1 | single-pass count matrix <br> probability matrix (row normalization) | MLE probabilities <br> train/val/test split | perplexity calculation | trigram probability lookup <br> prefix-based prediction | Preprocessed n-grams |
|Language Modeling (N-grams)|[Assignment 4](5/assignment_4.ipynb)| sentence tokenization <br> add boundary markers | build unigram/bigram/trigram counts | Q1: MLE probability <br> Q2: Laplace smoothing <br> Q4: Add-k smoothing <br> Q5: Linear interpolation | Q3: perplexity calculation | predict next word probability | Text corpus |

## ML Process Reference

### 1. Data Prep
- Data acquisition
- Labeling
- Data cleaning - "This movie was AMAZING!!!" → "this movie was amazing"
- Tokenization - "this movie was amazing" → ["this", "movie", "was", "amazing"]

### 2. Feature Extraction
Transforms data WITHOUT learning from it. Converts data into features that can be used to compare different data points.

### 3. Model Training
Learning patterns from data.

### 4. Evaluation & Fine-Tuning
Testing your model's performance on unseen data and iteratively improving it.

### 5. Deployment & Inference
Using your trained model in production to make predictions on new, real-world inputs.

## Dependencies

Each assignment maintains its own `requirements.txt` with pinned versions:

```txt
# Example: assignment_1/requirements.txt
jupyter-kernel-gateway==2.5.2
numpy==1.24.3
pandas==2.0.3
scikit-learn==1.3.0
```

## Data Files

Data files are stored alongside notebooks and accessed via GitHub raw URLs:

```python
# Example: Loading data in notebook
import requests

data_url = 'https://raw.githubusercontent.com/YOUR_USERNAME/nlp-assignments/main/assignment_1/shakespeare-edit.txt'
response = requests.get(data_url)
text = response.text
```

## Related Repositories

- **[nlp-assignment-viewer](https://github.com/YOUR_USERNAME/nlp-assignment-viewer)** - Frontend web interface
- **[nlp-assignment-runtimes](https://github.com/YOUR_USERNAME/nlp-assignment-runtimes)** - Backend execution environments

## License

MIT
