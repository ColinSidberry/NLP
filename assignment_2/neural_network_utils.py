"""
Neural Network Utilities Module
CS 6120 Assignment 2 - Shared Functions

This module contains all the core neural network functions used across
Questions 1-5 of the assignment. Import these functions in your individual
question notebooks to avoid code duplication.

Usage:
    from neural_network_utils import sigmoid, inference_layer, bce_forward
    # or
    from neural_network_utils import *
"""

import numpy as np
import pickle
from utils import extract_features


def sigmoid(x):
    """
    This function implements the logistic regression algorithm.
    Args:
        x: A numpy array of shape (d,) or (N, d) representing
           the input data.
    Returns:
        y: A numpy array of shape (l,) or (N, l) representing
           the output data.
    """
    return 1 / (1 + np.exp(-x))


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
    h = inference_layer(X, W1, b1)  # Shape: (H, N) - each row is a hidden detector

    # Layer 2: Hidden representations → Final sentiment prediction
    y = inference_layer(h, W2, b2)  # Shape: (1, N) - probability of positive sentiment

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


def bce_backward(yhat, y):
    """
    Computes the gradient of binary cross-entropy loss with respect to the pre-activation
    (before sigmoid) of the output layer.

    This implements the combined gradient of BCE loss + sigmoid activation, which
    simplifies beautifully to just (yhat - y).

    Args:
        yhat: A numpy array of shape (1, N) representing the predicted probabilities
        y: A numpy array of shape (1, N) or (N,) representing the true labels
    Returns:
        dL_dz: A numpy array of shape (1, N) representing gradients w.r.t. pre-activation
    """
    # Ensure y has the same shape as yhat
    if y.ndim == 1:
        y = y.reshape(1, -1)
    elif y.ndim == 2 and y.shape[0] != 1:
        y = y.T

    # The beautiful simplification: BCE + sigmoid gradient = yhat - y
    dL_dz = yhat - y

    return dL_dz


def update_params(batchx, batchy, W1, b1, W2, b2, lr=0.01):
    """
    Updates network parameters using gradient descent.

    This is where the magic happens! We compute gradients and take a step
    in the direction that reduces the loss.

    Args:
        batchx: Mini-batch of features, shape (d, N)
        batchy: Mini-batch of labels, shape (N,)
        W1: First layer weights, shape (h, d)
        b1: First layer bias, shape (h,)
        W2: Second layer weights, shape (1, h)
        b2: Second layer bias, scalar
        lr: Learning rate (step size), default 0.01

    Returns:
        W1_new: Updated first layer weights
        b1_new: Updated first layer bias
        W2_new: Updated second layer weights
        b2_new: Updated second layer bias
    """

    # Step 1: Forward pass to get current predictions
    h = sigmoid(np.dot(W1, batchx) + b1.reshape(-1, 1))  # First layer
    yhat = sigmoid(np.dot(W2, h) + b2)                   # Second layer

    # Step 2: Compute gradients using our gradient functions
    dL_dz2 = bce_backward(yhat, batchy)  # BCE + sigmoid gradient

    # Second layer gradients
    dL_dW2 = np.dot(dL_dz2, h.T)  # (1, h)
    dL_db2 = np.sum(dL_dz2)       # scalar

    # First layer gradients (backprop through second layer)
    dL_dh = np.dot(W2.T, dL_dz2)           # (h, N)
    dL_dz1 = dL_dh * h * (1 - h)           # sigmoid derivative
    dL_dW1 = np.dot(dL_dz1, batchx.T)      # (h, d)
    dL_db1 = np.sum(dL_dz1, axis=1)        # (h,)

    # Step 3: Gradient descent updates (move in opposite direction of gradient)
    W1_new = W1 - lr * dL_dW1
    b1_new = b1 - lr * dL_db1
    W2_new = W2 - lr * dL_dW2
    b2_new = b2 - lr * dL_db2

    return W1_new, b1_new, W2_new, b2_new


def train_nn(filename, hidden_layer_size, iters=1e6, lr=0.01):
    """
    Reads in data (twitter_data.pkl), initiates parameters, extracts features
    and returns the trained parameters.

    This is the complete neural network training pipeline that brings together
    all the components we've built in Questions 1-4.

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

    # Extract features for all training examples
    X_train = np.array([extract_features(tweet, freqs) for tweet in train_x]).T
    y_train = np.array(train_y)

    # Initialize parameters
    d, N = X_train.shape
    h = hidden_layer_size

    W1 = np.random.randn(h, d) * 0.01
    b1 = np.zeros(h)
    W2 = np.random.randn(1, h) * 0.01
    b2 = 0.0

    # Training loop
    for i in range(int(iters)):
        # Forward pass
        z1 = np.dot(W1, X_train) + b1.reshape(-1, 1)
        h_layer = sigmoid(z1)
        z2 = np.dot(W2, h_layer) + b2
        yhat = sigmoid(z2)

        # Compute loss
        loss = bce_forward(yhat.flatten(), y_train)

        # Backward pass & parameter updates
        W1, b1, W2, b2 = update_params(X_train, y_train, W1, b1, W2, b2, lr)

        # Print progress
        if i % 1000 == 0:
            print(f"Iteration {i}: Loss = {loss:.4f}")

    return W1, b1, W2, b2