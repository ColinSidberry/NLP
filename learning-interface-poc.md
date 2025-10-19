# Learning Interface POC - Multi-Lens Knowledge Graph Explorer

## Problem Statement

### The Re-Entry Challenge
When returning to learning materials after time away (days/weeks), re-entry is difficult because:

1. **Information overload** - Too many topics "swimming" in your head without clear structure
2. **Weak mental architecture** - Topics lack a solidified framework to organize them
3. **Lost context** - Hard to remember:
   - Where you left off
   - How current topic relates to other knowledge
   - Why this topic matters in the bigger picture
4. **Time cost** - Current approach takes 3-5 minutes to regain context; goal is 30 seconds

### Current Approach Limitations
The existing README table approach:
- Flat structure obscures conceptual relationships
- Assignment-centric (not topic-centric)
- Single view doesn't support multiple mental models
- No visual cues for progression or connections

## Goals

### Primary Goal
**30-second context recovery**: When returning to NLP materials, be able to quickly understand:
1. Where you last left off
2. How current topic connects to other topics
3. What the next logical step is

### Secondary Goals
1. **See multiple organizational lenses** - View the same material through different conceptual frameworks
2. **Understand concept relationships** - Make overlapping concepts and dependencies visible
3. **Support targeted deep dives** - Quickly find relevant materials for specific questions
4. **Build solidified mental architecture** - Create a stable framework where topics naturally fit

## Success Criteria

### Must Have
- ✅ **Ease of re-entry**: Can reorient in < 30 seconds after weeks away
- ✅ **Visible connections**: Can see how topics relate across different dimensions
- ✅ **Clear progression**: Can identify what builds on what
- ✅ **Reduced overwhelm**: Information feels organized, not swimming

### Nice to Have
- Fast performance (< 1 second to switch views)
- Beautiful, calming visual design

## Key Architectural Insight

### Training Goals as Foundational Unit

**Paradigm Shift:** Move from assignment-centric to topic-centric organization.

**Before (Assignment-Centric):**
```
Assignment 1 → contains multiple topics
Assignment 2 → contains multiple topics
Assignment 3 → contains multiple topics
```

**After (Topic-Centric):**
```
Training Goal: Language Modeling
├─ Example 1: Assignment 1 (prefix expansion)
├─ Example 2: Lab 5.1 (n-gram preprocessing)
├─ Example 3: Lab 5.2 (OOV handling)
└─ Example 4: Assignment 4 (full n-gram LM)
```

**Mental Model:**
- Training goals = Topics you're learning
- Assignments = Experiments/examples that demonstrate those topics
- Like a research reviewer tracking experiments by research question

**Why This Matters:**
- Aligns with how you learn: "What am I trying to achieve?" (training goal) comes before "What file am I in?" (assignment)
- Makes connections visible: Multiple assignments can demonstrate the same training goal
- Supports progression: See how understanding of a training goal deepens across assignments

## Proposed Solution: Multi-Lens Knowledge Graph Explorer

### Core Concept
A visual interface that displays the same learning materials through multiple organizational lenses, with smooth transitions showing how concepts relate across different frameworks.

### The 6 Organizational Lenses

#### 1. Training Goal Families
**Use case:** "What problems am I learning to solve?"

- **Language Modeling & Text Prediction** (5 assignments)
  - Prefix autocomplete (A1), N-gram preprocessing (Lab 5.1), OOV handling (Lab 5.2), Language model building (Lab 5.3), Full n-gram LM (A4)
- **Sentiment Classification** (2 assignments)
  - Naive Bayes (Lab 3), Neural Network (A2)
- **Text Correction** (2 assignments)
  - Edit distance (A3), Autocorrect (Lab 4)

#### 2. Progression Paths
**Use case:** "What builds on what? Where should I start?"

- **Path 1: Text → Statistics → Prediction**
  - Start: Tokenization + frequency (A1) → Add: N-grams (Lab 5.1) → Add: Smoothing (Lab 5.2) → Add: Probabilities (Lab 5.3) → Complete: Full LM (A4)
- **Path 2: Text → Features → Classification**
  - Start: Bag-of-words (A2, Lab 3) → Branch A: Naive Bayes (Lab 3) → Branch B: Neural (A2)
- **Path 3: Text → Similarity → Correction**
  - Start: Edit distance (A3) → Apply: Autocorrect (Lab 4)

#### 3. Pipeline Stage Emphasis
**Use case:** "What ML stage does this teach me?"

- **Feature Extraction Focus**: N-gram construction, bag-of-words, vocabulary building
- **Model Training Focus**: MLE, Naive Bayes, Backprop, Smoothing
- **Inference Focus**: Autocomplete, next word prediction, spell-check

#### 4. Technique Type
**Use case:** "How sophisticated is this technique?"

- **Count-Based Methods**: Word frequency, n-gram tables, edit distance
- **Statistical Models**: N-gram LMs with smoothing, Naive Bayes
- **Gradient-Based Learning**: Neural network with backprop

#### 5. Data Processing Pipeline
**Use case:** "Where in the ML pipeline am I working?"

- **Data Preparation**: Cleaning, tokenization, vocabulary management
- **Feature Engineering**: N-grams, bag-of-words
- **Model Building**: Probabilistic, neural
- **Inference & Application**: Generation, classification, correction

#### 6. Problem Complexity
**Use case:** "How complex is this problem?"

- **Single-Feature Problems**: Word frequency, edit distance
- **Multi-Feature Problems**: N-gram models, bag-of-words classification
- **Learning + Optimization**: Naive Bayes, neural networks

### Interface Design

#### Exploration Mode (Main Screen)
```
┌─────────────────────────────────────────────────────┐
│ Header: [Progression*] [Training Goal] [Pipeline]...│
├──────────────────────┬──────────────────────────────┤
│                      │  Right Panel:                │
│  ┌────┐  ┌────┐     │  📘 Current Lens:            │
│  │ A1 │  │Lab │     │  Progression Paths           │
│  └────┘  │5.1 │     │                              │
│           └────┘     │  Why this view:              │
│  Path 1: Text→Stats  │  Shows how concepts build    │
│  ─────────           │  sequentially                │
│  ┌────┐  ┌────┐     │                              │
│  │Lab │  │ A4 │     │  🎯 Current Focus:           │
│  │5.2 │  └────┘     │  Completing statistical LM   │
│  └────┘             │  foundation (Week 5)         │
│                      │                              │
│  Path 2: Text→Class  │  ⏭️ Next: Topic Modeling    │
│  ─────────           │  (Week 7)                    │
│  ┌────┐  ┌────┐     │                              │
│  │Lab3│  │ A2 │     │                              │
│  └────┘  └────┘     │                              │
└──────────────────────┴──────────────────────────────┘
```

**Interactions:**
- Click lens tab → cards reorganize with subtle animation/connection lines
- Hover card → shows "why in this group"
- Click card → opens Focus Mode

#### Focus Mode (Notebook View)
```
┌─────────────────────────────────────────────────────┐
│ ← Exploration    [Lab 5.1 - N-gram Preprocessing]   │
├──────┬──────────────────────────────────────────────┤
│ 📍   │                                              │
│ Bread│  Notebook Summary Card:                      │
│ crumb│  ─────────────────────                       │
│ ────│  Training Goal: Language Modeling            │
│ Path:│  Techniques: Tokenization, sentence markers  │
│ Lang │                                              │
│ Model│  Key Functions:                              │
│ >Lab │  - NLTK word_tokenize()                      │
│ 5.1  │  - add_sentence_markers()                    │
│      │  - extract_ngrams()                          │
│ ──── │                                              │
│ Next:│  Code Snippets:                              │
│ Lab  │  [2-3 representative code blocks]            │
│ 5.2  │                                              │
│ A4   │  [Open Full Notebook] button                 │
│      │                                              │
└──────┴──────────────────────────────────────────────┘
```

**Left Sidebar (collapsed by default):**
- Breadcrumb showing current path in selected lens
- 2-3 "Next" related notebooks based on current lens

#### Animation/Transition Behavior
When switching lenses:
1. **Subtle highlighting** (not full box movement)
2. **Connection lines** briefly flash between related topics
3. **Pulse/glow** on notebooks that appear in multiple groups
4. **Fade in/out** group boundaries

**Why:** Shows relationships without spatial disorientation. Reveals that concepts overlap across different mental models.

### Additional Features

#### Learning Path Timeline (Future)
A chronological view showing:
- Date completed
- Time spent
- Notes/reflections
- Useful for: "What was I working on 2 weeks ago?"

#### Persistent Current Focus Indicator
Visible in all views:
> 🎯 Currently: Language Modeling (Week 5) → Next: Topic Modeling (Week 7)

#### Search & Filtering
- Search bar: "Find: smoothing" → highlights Lab 5.2, A4
- Filter: "Show only: incomplete" or "Show only: Labs"

## Implementation Approach

### MVP (Version 1) - Focus on Core Value
**Goal:** Validate that multiple lenses + visual organization solve the 30-second reorientation problem

**Scope:**
1. ✅ Multiple lens selector in header (at least 3 lenses: Progression, Training Goal, Pipeline Stage)
2. ✅ Visual card-based layout with grouped topics
3. ✅ Right panel explaining current lens
4. ✅ Hover tooltips showing "why in this group"
5. ✅ Simple fade transitions between lenses (not full animation yet)
6. ✅ Notebook summary cards (not full Jupyter integration)
7. ✅ Basic breadcrumb navigation in Focus Mode

**Out of Scope for MVP:**
- Animated connection lines
- Full Jupyter notebook integration
- Timeline view
- Search/filtering
- Export functionality

**Success Metric:** Can you reorient in < 30 seconds after 1 week away?

### Version 2 - Add Richness
After validating core concept, add:
- Animated connections showing concept overlap
- Full Jupyter integration (or deep links)
- Learning path timeline
- Search and filtering

## Data Structure

### Topic Schema
```json
{
  "id": "language-modeling",
  "name": "Language Modeling & Text Prediction",
  "description": "Building statistical models to predict/generate text",
  "assignments": [
    {
      "id": "a1",
      "name": "Prefix Expansion",
      "file": "assignment_1/assignment_1.ipynb",
      "summary": "Basic frequency counting for autocomplete",
      "techniques": ["tokenization", "Counter", "frequency sorting"],
      "pipeline_stages": ["feature_extraction", "inference"],
      "complexity": "single_feature",
      "builds_on": [],
      "leads_to": ["lab_5_1", "lab_5_2"]
    },
    // ... more assignments
  ]
}
```

### Lens Configuration
```json
{
  "lenses": [
    {
      "id": "training_goal",
      "name": "Training Goal Families",
      "description": "Groups by what problem you're solving",
      "use_case": "Compare different approaches to same problem"
    },
    {
      "id": "progression",
      "name": "Progression Paths",
      "description": "Shows how concepts build on each other",
      "use_case": "Understand dependencies and where to start"
    },
    // ... more lenses
  ]
}
```

## Next Steps for POC

### 1. Define Data Model
- [ ] Create JSON schema for topics and assignments
- [ ] Map current 9 assignments to training goals
- [ ] Define relationships (builds_on, leads_to, related_via)

### 2. Build Static Mockup
- [ ] Create HTML/CSS mockup of Exploration Mode
- [ ] Implement card layout with manual grouping
- [ ] Test: Does visual grouping feel clearer than table?

### 3. Add Interactivity
- [ ] Implement lens switching with JavaScript
- [ ] Add hover tooltips
- [ ] Test: Can you find related materials quickly?

### 4. Validate with Real Use
- [ ] Use the interface for 1 week
- [ ] Take a 1-week break from NLP
- [ ] Return and measure: How long to reorient?
- [ ] Document: What felt helpful? What was missing?

### 5. Decide on Tech Stack
Based on POC learnings, choose:
- Static site generator (11ty, Hugo) vs. React app
- Jupyter integration approach (nbviewer, JupyterLite, links)
- Hosting (GitHub Pages, Vercel, local only)

## Open Questions to Resolve

1. **Granularity:** Should topics be at the training goal level (coarse) or break down further into sub-topics?
2. **Notebook breakdown:** If an assignment covers multiple topics, do we:
   - Show it in multiple groups (duplicated)
   - Show it once with tags indicating multiple topics
   - Split notebook into multiple cards by section
3. **Future topics:** How to represent weeks 7-13 topics that aren't completed yet?
   - Placeholder cards?
   - Separate "Future" section?
   - Integrate into progression but mark as "upcoming"?
4. **Connection types:** What types of relationships should be visible?
   - Builds on (prerequisite)
   - Leads to (next step)
   - Related via technique
   - Related via dataset
   - Contrast with (alternative approach)

## Success Reflection

After building POC, reflect on:
- Did multiple lenses reduce overwhelm?
- Which lens did you use most? Why?
- Did visual grouping make connections clearer?
- Was 30-second reorientation achieved?
- What's still missing?

---

**Document Version:** 1.0
**Created:** 2025-10-11
**Purpose:** Design specification for learning interface POC to improve context recovery when returning to NLP coursework after time away.
