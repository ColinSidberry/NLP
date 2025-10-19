# Shakespeare Autocomplete: A Mini-ETL Pipeline

A simple autocomplete system that demonstrates the foundational concepts behind language models like ChatGPT, built as part of learning how AI text generation works.

## What This Demonstrates

This project shows the basic ETL (Extract, Transform, Load) pipeline that underlies all language models:

- **Extract**: Convert text into processable data
- **Transform**: Apply frequency-based pattern recognition
- **Load**: Generate suggestions based on learned patterns

While ChatGPT uses 175+ billion parameters and complex neural networks, this uses ~30,000 words and simple frequency matching - but the conceptual framework is identical.

## How It Works

1. **Vocabulary Building**: Reads Shakespeare's complete works, normalizes text, and creates a frequency-ranked vocabulary
2. **Pattern Matching**: For any prefix you type, finds matching words from the vocabulary
3. **Ranking**: Returns suggestions ordered by how often those words appear in Shakespeare

## Setup

```bash
pip install streamlit st-keyup
streamlit run assignment_1.py
```

You'll need `shakespeare-edit.txt` in the same directory.

## Example Results

- Type "the" → ["the", "thee", "they", "then", "their", "them", "there", "these", "therefore", "theres"]
- Type "cat" → ["catesby", "catch", "cat", "cato", "catching", "cattle", "cats", "caterpillars", "catastrophe", "catalogue"]
- Type "" (empty) → ["the", "and", "i", "to", "of", "a", "you", "my", "in", "that"] (most common words)

## The Connection to Modern AI

This simple system demonstrates why **scale changes everything**:

- **Vocabulary**: 30K Shakespeare words vs 50K+ tokens in GPT-2
- **Context**: Single prefix matching vs full sentence understanding
- **Processing**: Frequency lookup vs 1.5 billion parameter neural network
- **Output**: Simple word completion vs coherent paragraph generation

The core insight: Modern language models use the same ETL approach, just with learned patterns instead of frequency counts, and neural networks instead of simple matching.

## Related Reading

This code accompanies the article: ["What Actually Happens When You Ask ChatGPT How It Works"](link-to-your-article) - showing how ChatGPT's complex ETL pipeline builds on these same foundational concepts.