---
mainfont: "STIX Two Text"
mathfont: "STIX Two Math"
header-includes:
  - \usepackage{unicode-math}
  - \setmathfont{STIX Two Math}
---


# CS 6120 Assignment 2 - Mathematical Derivations and Results

## Question 2: Mathematical Derivations

### Question 2.1: Binary Cross-Entropy Loss Gradient

**Problem:** Derive the gradient for the BCE loss L(ŷ, y) with respect to its input ŷ.

**Given:** The BCE loss function:
$$L(\hat{y}, y) = -\frac{1}{N} \sum_{i=1}^{N} [y^{(i)} \log \hat{y}^{(i)} + (1-y^{(i)}) \log(1-\hat{y}^{(i)})]$$

**Derivation:**

Starting with the loss function:
$$L = -[y \log(\hat{y}) + (1-y) \log(1-\hat{y})]$$

Taking the partial derivative with respect to ŷ:
$$\frac{\partial L}{\partial \hat{y}} = -\left[y \cdot \frac{1}{\hat{y}} + (1-y) \cdot \frac{1}{1-\hat{y}} \cdot (-1)\right]$$

Simplifying:
$$\frac{\partial L}{\partial \hat{y}} = -\left[\frac{y}{\hat{y}} - \frac{1-y}{1-\hat{y}}\right]$$

Finding common denominator:
$$\frac{\partial L}{\partial \hat{y}} = -\left[\frac{y(1-\hat{y}) - (1-y)\hat{y}}{\hat{y}(1-\hat{y})}\right]$$

Expanding the numerator:
$$\frac{\partial L}{\partial \hat{y}} = -\left[\frac{y - y\hat{y} - \hat{y} + y\hat{y}}{\hat{y}(1-\hat{y})}\right]$$

Simplifying:
$$\frac{\partial L}{\partial \hat{y}} = -\left[\frac{y - \hat{y}}{\hat{y}(1-\hat{y})}\right]$$

**Final Result:**
$$\boxed{\frac{\partial L}{\partial \hat{y}} = \frac{\hat{y} - y}{\hat{y}(1-\hat{y})}}$$

---

### Question 2.2: Sigmoid Function Gradient

**Problem:** Derive the gradient for the sigmoid function σ(z).

**Given:** The sigmoid function:
$$\sigma(z) = \frac{1}{1 + e^{-z}}$$

**Derivation:**

Rewrite sigmoid as:
$$\sigma(z) = (1 + e^{-z})^{-1}$$

Using the chain rule:
$$\frac{\partial \sigma(z)}{\partial z} = -(1 + e^{-z})^{-2} \cdot \frac{\partial}{\partial z}(1 + e^{-z})$$

Computing the inner derivative:
$$\frac{\partial}{\partial z}(1 + e^{-z}) = -e^{-z}$$

Substituting back:
$$\frac{\partial \sigma(z)}{\partial z} = -(1 + e^{-z})^{-2} \cdot (-e^{-z}) = \frac{e^{-z}}{(1 + e^{-z})^2}$$

Express in terms of σ(z):
$$\frac{e^{-z}}{(1 + e^{-z})^2} = \frac{1}{1 + e^{-z}} \cdot \frac{e^{-z}}{1 + e^{-z}}$$

Since $\sigma(z) = \frac{1}{1 + e^{-z}}$ and $\frac{e^{-z}}{1 + e^{-z}} = 1 - \sigma(z)$:

**Final Result:**
$$\boxed{\frac{\partial \sigma(z)}{\partial z} = \sigma(z)(1 - \sigma(z))}$$

---

### Question 2.3: Single Layer Network Gradients

**Problem:** For the function ŷ = σ(Wh + b), derive the gradients with respect to W, h, and b.

**Given:**
- ŷ = σ(Wh + b)
- z = Wh + b
- ŷ = σ(z)

**Derivation:**

Using the chain rule: $\frac{\partial \hat{y}}{\partial W} = \frac{\partial \hat{y}}{\partial z} \cdot \frac{\partial z}{\partial W}$

We know:
- $\frac{\partial \hat{y}}{\partial z} = \hat{y}(1-\hat{y})$ (sigmoid derivative)
- $\frac{\partial z}{\partial W} = h$ (since z = Wh + b)

Therefore:
$$\boxed{\frac{\partial \hat{y}}{\partial W} = \hat{y}(1-\hat{y}) \cdot h}$$

Similarly for h:
$$\boxed{\frac{\partial \hat{y}}{\partial h} = \hat{y}(1-\hat{y}) \cdot W}$$

And for b:
$$\boxed{\frac{\partial \hat{y}}{\partial b} = \hat{y}(1-\hat{y})}$$

---

### Question 2.4: Complete Two-Layer Network Gradients

**Problem:** Derive all gradients for the complete two-layer network with BCE loss.

**Network Architecture:**
- z₁ = W₁x + b₁
- h = σ(z₁)
- z₂ = W₂h + b₂
- ŷ = σ(z₂)
- L = BCE(ŷ, y)

**Key Insight:** The beautiful simplification occurs when combining BCE loss with sigmoid:
$$\frac{\partial L}{\partial z_2} = \frac{\partial L}{\partial \hat{y}} \cdot \frac{\partial \hat{y}}{\partial z_2} = \frac{\hat{y} - y}{\hat{y}(1-\hat{y})} \cdot \hat{y}(1-\hat{y}) = \hat{y} - y$$

**Output Layer Gradients:**
$$\boxed{\frac{\partial L}{\partial W_2} = (\hat{y} - y) \cdot h^T}$$
$$\boxed{\frac{\partial L}{\partial b_2} = \hat{y} - y}$$

**Hidden Layer Gradients:**
Using backpropagation through the output layer:
$$\frac{\partial L}{\partial h} = (\hat{y} - y) \cdot W_2$$

Then through the hidden layer activation:
$$\frac{\partial L}{\partial z_1} = \frac{\partial L}{\partial h} \cdot h \cdot (1 - h) = (\hat{y} - y) \cdot W_2 \cdot h \cdot (1 - h)$$

**First Layer Gradients:**
$$\boxed{\frac{\partial L}{\partial W_1} = [(\hat{y} - y) \cdot W_2 \odot h \odot (1 - h)] \cdot x^T}$$
$$\boxed{\frac{\partial L}{\partial b_1} = (\hat{y} - y) \cdot W_2 \odot h \odot (1 - h)}$$

Where $\odot$ denotes element-wise multiplication.

---

## Question 5: Training Results and Analysis

### Model Architecture
- **Input features:** 3 (bias, positive word count, negative word count)
- **Hidden layer:** 3 units
- **Output layer:** 1 unit (sentiment probability)
- **Activation:** Sigmoid for both layers
- **Loss function:** Binary Cross-Entropy

### Training Configuration
- **Learning rate:** 0.1
- **Training iterations:** 50 (reduced for quick demonstration)
- **Optimization:** Gradient descent

### Model Parameters (Saved in assignment2.pkl)
```
W1 shape: (3, 3) - Hidden layer weights
W2 shape: (1, 3) - Output layer weights
b1 shape: (3,)   - Hidden layer biases
b2: scalar       - Output layer bias
```

### Sample Predictions
The trained model can process tweets by:
1. Extracting features: [bias=1.0, positive_count, negative_count]
2. Computing hidden layer activations
3. Producing sentiment probability (0-1 scale)
4. Classifying as positive (probability > 0.5) or negative (probability $\leq$ 0.5)

**Example Usage:**
```python
# Load trained parameters
with open('assignment2.pkl', 'rb') as f:
    params = pickle.load(f)

# Predict sentiment for new tweet
features = extract_features("I love this movie!", freqs)
prediction = inference_2layers(features, params['W1'], params['W2'],
                              params['b1'], params['b2'])
sentiment = "Positive" if prediction > 0.5 else "Negative"
```

### Key Mathematical Insights

1. **BCE + Sigmoid Simplification:** The gradient of BCE loss combined with sigmoid activation simplifies beautifully to just (ŷ - y), making backpropagation computationally efficient.

2. **Chain Rule Application:** The systematic application of the chain rule allows us to propagate errors backward through the network, adjusting each parameter based on its contribution to the final error.

3. **Feature Engineering:** The network learns to combine positive and negative word counts with appropriate weights to make sentiment predictions.
