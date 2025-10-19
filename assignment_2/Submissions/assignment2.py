"""
CS 6120 Assignment 2: Neural Network for Twitter Sentiment Analysis
Student: [YOUR NAME + LDAP]

This file contains implementations of inference (Q1), gradients (Q3),
optimization (Q4), and training (Q5) for a two-layer neural network
predicting tweet sentiment.
"""

import numpy as np
import pickle
from utils import extract_features


def sigmoid(x):
    """
    This function implements the sigmoid activation function.
    Args:
        x: A numpy array of shape (d,) or (N, d) representing
           the input data.
    Returns:
        y: A numpy array of shape (l,) or (N, l) representing
           the output data.
    """
    return 1 / (1 + np.exp(-np.clip(x, -500, 500)))


def inference_layer(X, W, b):
    """
    Implements the forward propagation for the logistic regression model.
    Args:
        X: The input data, of shape (number of features, number of examples).
        W: Weights, a numpy array of shape l x d.
        b: Bias, a scalar.
    Returns:
        y: The output of shape l or l x N
    """
    # Validate dimensions
    if X.ndim != 2:
        raise ValueError(f"X must be 2D (d, N), got shape {X.shape}")
    if W.ndim != 2:
        raise ValueError(f"W must be 2D (l, d), got shape {W.shape}")

    # Validate matrix multiplication compatibility
    if X.shape[0] != W.shape[1]:
        raise ValueError(f"W expects {W.shape[1]} features, but X has {X.shape[0]}")

    if np.isscalar(b):
        z = W @ X + b
    else:
        if b.shape[0] != W.shape[0]:
          raise ValueError(f"Vector bias length ({b.shape[0]}) must match W output dim ({W.shape[0]})")
        z = W @ X + b.reshape(-1, 1)

    return sigmoid(z)


def inference_2layers(X, W1, W2, b1, b2):
    """
    Implements the forward propagation of a two layer neural network model.

    Args:
        X: The input data, with shape either d or d x N
        W1: Weights for the first weight matrix: shape = H x d
        W2: Weights for the second matrix: shape = 1 x H
        b1: Bias value for first layer
        b2: Bias value for second layer
    Returns:
        y: Singular output data (1, 0), with shape either 1 or N.
    """
    # Handle single example input: convert (d,) to (d, 1)
    if X.ndim == 1:
        X = X.reshape(-1, 1)
    elif X.ndim != 2:
        raise ValueError(f"X must be 1D or 2D, got shape {X.shape}")

    # Layer 1: Input features → Hidden representations
    h = inference_layer(X, W1, b1)  # Shape: (H, N)

    # Layer 2: Hidden representations → Final sentiment prediction
    y = inference_layer(h, W2, b2)  # Shape: (1, N)

    return y


def bce_forward(yhat, y):
    """
    This function calculates the binary cross-entropy loss.
    Args:
        yhat: A numpy array of shape (N,) representing the predicted outputs
        y: A numpy array of shape (N,) representing the target labels.
    Returns:
        loss_value: The computed loss value
    """
    # Add small epsilon to prevent log(0) which would give -infinity
    epsilon = 1e-15
    yhat_clipped = np.clip(yhat, epsilon, 1 - epsilon)

    # BCE formula: -[y*log(yhat) + (1-y)*log(1-yhat)]
    # Average across all examples
    loss = -np.mean(y * np.log(yhat_clipped) + (1 - y) * np.log(1 - yhat_clipped))

    return loss


def gradients(X, y, W1, W2, b1, b2):
    """
    Calculate the gradients of the cost functions with respect to W1, W2, b1, and b2.

    Args:
        X: Input data of shape (d, N) representing the input data.
        y: Target / output labels of shape (N,)
        W1: Weight np.array of shape (h, d), first layer
        b1: Bias np.array of shape (h,), first layer
        W2: Weight np.array of shape (1, h), second layer
        b2: Bias value, second layer
    Returns:
        dW1: Derivative of cost fxn w/r/t W1
        dW2: Derivative of cost fxn w/r/t W2
        db1: Derivative of cost fxn w/r/t b1
        db2: Derivative of cost fxn w/r/t b2
        L: Loss value
    """
    # Forward pass to get current predictions
    h = sigmoid(np.dot(W1, X) + b1.reshape(-1, 1))  # First layer
    yhat = sigmoid(np.dot(W2, h) + b2)               # Second layer

    # Flatten yhat and ensure y has correct shape for loss computation
    yhat_flat = yhat.flatten()
    y_flat = y.flatten() if y.ndim > 1 else y

    # Compute loss
    L = bce_forward(yhat_flat, y_flat)

    # Ensure y has the same shape as yhat for gradient computation
    if y.ndim == 1:
        y = y.reshape(1, -1)
    elif y.ndim == 2 and y.shape[0] != 1:
        y = y.T

    # Backward pass: compute gradients using backpropagation
    # Output layer error (BCE + sigmoid simplification: yhat - y)
    dL_dz2 = yhat - y  # Shape: (1, N)

    # Second layer gradients
    dW2 = np.dot(dL_dz2, h.T)  # (1, h)
    db2 = np.sum(dL_dz2)       # scalar

    # First layer gradients (backprop through second layer)
    dL_dh = np.dot(W2.T, dL_dz2)           # (h, N)
    dL_dz1 = dL_dh * h * (1 - h)           # sigmoid derivative
    dW1 = np.dot(dL_dz1, X.T)              # (h, d)
    db1 = np.sum(dL_dz1, axis=1)           # (h,)

    return dW1, dW2, db1, db2, L


def update_params(batchx, batchy, W1, b1, W2, b2, lr=0.01):
    """
    Updates your parameters using gradient descent.

    Args:
        batchx: Mini-batch of features
        batchy: Corresponding mini-batch of labels
        W1: Starting value of W1
        b1: Starting value of b1
        W2: Starting value of W2
        b2: Starting value of b2
        lr: Learning parameter, default to 0.01
    Returns:
        W1: New value of W1
        b1: New value of b1
        W2: New value of W2
        b2: New value of b2
    """
    # Compute gradients
    dW1, dW2, db1, db2, L = gradients(batchx, batchy, W1, W2, b1, b2)

    # Gradient descent updates (move in opposite direction of gradient)
    W1_new = W1 - lr * dW1
    b1_new = b1 - lr * db1
    W2_new = W2 - lr * dW2
    b2_new = b2 - lr * db2

    return W1_new, b1_new, W2_new, b2_new


def train_nn(filename, hidden_layer_size, iters=1e6, lr=0.01):
    """
    Reads in data (twitter_data.pkl), initiates parameters, extracts features
    and returns the trained parameters.

    Args:
        filename: Path to twitter_data.pkl file
        hidden_layer_size: Number of hidden units (h)
        iters: Number of training iterations (default 1e6)
        lr: Learning rate (default 0.01)
    Returns:
        W1: Trained first layer weights
        b1: Trained first layer biases
        W2: Trained second layer weights
        b2: Trained second layer bias
    """
    # Load the data
    with open(filename, 'rb') as f:
        data = pickle.load(f)

    train_x = data['train_x']
    train_y = data['train_y']
    test_x = data['test_x']
    test_y = data['test_y']
    freqs = data['freqs']

    # Review the data
    print("Training Data: ", train_x[0])
    # This is how you extract features
    print("Features ", extract_features(train_x[0], freqs))

    # Extract features for all training examples
    print("Extracting features for training data...")
    X_train_list = [extract_features(tweet, freqs) for tweet in train_x]
    X_train = np.vstack(X_train_list).T  # Stack and transpose to get (3, N)
    y_train = np.array(train_y)

    # Extract features for test data
    print("Extracting features for test data...")
    X_test_list = [extract_features(tweet, freqs) for tweet in test_x]
    X_test = np.vstack(X_test_list).T  # Stack and transpose to get (3, N)
    y_test = np.array(test_y)

    # Initialize parameters
    d, N = X_train.shape
    h = hidden_layer_size

    print(f"Network architecture: {d} → {h} → 1")
    print(f"Training examples: {N}")

    # Initialize weights with small random values
    np.random.seed(42)  # For reproducibility
    W1 = np.random.randn(h, d) * 0.01
    b1 = np.zeros(h)
    W2 = np.random.randn(1, h) * 0.01
    b2 = 0.0

    # Training loop with progress tracking
    train_losses = []
    test_losses = []

    print("Starting training...")
    for i in range(int(iters)):
        # Forward pass
        z1 = np.dot(W1, X_train) + b1.reshape(-1, 1)
        h_layer = sigmoid(z1)
        z2 = np.dot(W2, h_layer) + b2
        yhat = sigmoid(z2)

        # Compute training loss
        train_loss = bce_forward(yhat.flatten(), y_train)
        train_losses.append(train_loss)

        # Compute test loss for monitoring
        if i % 1000 == 0:
            z1_test = np.dot(W1, X_test) + b1.reshape(-1, 1)
            h_test = sigmoid(z1_test)
            z2_test = np.dot(W2, h_test) + b2
            yhat_test = sigmoid(z2_test)
            test_loss = bce_forward(yhat_test.flatten(), y_test)
            test_losses.append(test_loss)

            print(f"Iteration {i}: Train Loss = {train_loss:.4f}, Test Loss = {test_loss:.4f}")

        # Backward pass & parameter updates
        W1, b1, W2, b2 = update_params(X_train, y_train, W1, b1, W2, b2, lr)

    # Final evaluation
    print("\nTraining completed!")

    # Test on a few examples
    print("\nTesting on sample tweets:")
    test_indices = [0, 1, 2, 3, 4]  # First 5 test examples
    for idx in test_indices:
        tweet = test_x[idx]
        true_label = test_y[idx]
        features = extract_features(tweet, freqs).reshape(-1, 1)

        prediction = inference_2layers(features, W1, W2, b1, b2)
        pred_prob = prediction[0, 0]
        pred_label = 1 if pred_prob > 0.5 else 0

        print(f"Tweet: '{tweet[:50]}...'")
        print(f"True: {true_label}, Predicted: {pred_label} (prob: {pred_prob:.3f})")
        print(f"Sentiment: {'Positive' if pred_prob > 0.5 else 'Negative'}")
        print("-" * 50)

    return W1, b1, W2, b2


if __name__ == "__main__":
    # Example usage - uncomment to test
    # Note: Requires twitter_data.pkl and utils.py to be available
    pass
    # W1, b1, W2, b2 = train_nn('twitter_data.pkl', hidden_layer_size=10, iters=5000, lr=0.01)