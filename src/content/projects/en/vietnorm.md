---
title: VietNorm — Fine-tuned LLMs for Vietnamese Text Normalization
slug: vietnorm
lang: en
order: 2
status: done
summary: Turns teencode, abbreviations and missing diacritics into standard Vietnamese. Five LLMs fine-tuned with QLoRA on free GPUs beat a fully fine-tuned seq2seq baseline, and a 4-bit model runs as a free live demo.
metrics:
  - { label: "errors corrected on test (Gemma-4-E4B + QLoRA; BARTpho: 64%)", value: "84%" }
  - { label: "Qwen2.5-7B error reduction, 5-shot prompting to QLoRA (dev)", value: "19% → 78%" }
  - { label: "smaller Gemma-4-E2B, quantized to 4-bit with negligible loss", value: "81%" }
  - { label: "median CPU latency with prompt caching", value: "5.6 s → 2.8 s" }
tech: [Python, PyTorch, Hugging Face, QLoRA, llama.cpp, Gradio]
github: https://github.com/qnghi13/VietNorm
demo: https://huggingface.co/spaces/qnghi13/VietNorm
images:
  - { src: "../../../assets/projects/vietnorm/demo.png", alt: "VietNorm live demo normalizing the comment “a tí a tèo a nào e cũng wuý”, with each corrected word highlighted" }
  - { src: "../../../assets/projects/vietnorm/test-err.png", alt: "Bar chart of test error reduction rate by model: LLMs fine-tuned with QLoRA (top: Gemma-4-E4B, 0.843) against fully fine-tuned seq2seq models (BARTpho, 0.643)" }
---

## Problem

Vietnamese social-media text is full of teencode, abbreviations and missing diacritics — "z anh mua dthoai mới cho em nha" should read "vậy anh mua điện thoại mới cho em nha". Downstream NLP models break on this noise.

Most tokens are already correct, so plain accuracy hides the real task. Every model is scored by **error reduction rate (ERR)**: 0 means no better than leaving the text unchanged, 1 means every error is fixed.

## Approach

- An end-to-end pipeline on **ViLexNorm** (EACL 2024): 10,467 Facebook and TikTok comments.
- **Fine-tuned 5 LLMs with QLoRA** (Qwen2.5, Qwen3.5, Gemma 4) on free Kaggle GPUs, compared with fully fine-tuned seq2seq baselines (BARTpho, ViT5).
- One evaluator for every model. Configurations are chosen on dev only, each final one runs on test once (mean over 3 seeds), and the rule for keeping a change is written down before the run.
- Deployment: the smaller Gemma-4-E2B runs as a **free live demo** (Gradio on a ZeroGPU Space), and as a 4-bit GGUF served with **llama.cpp on CPU**.

## Results

- **Gemma-4-E4B reached 84% ERR on test**, ahead of a fully fine-tuned BARTpho baseline at 64%.
- Fine-tuning is what makes LLMs useful here: Qwen2.5-7B went from **19% with 5-shot prompting to 78%** on dev after QLoRA.
- The smaller **Gemma-4-E2B scored 81%** and lost a negligible amount when quantized to 4-bit; reusing the cached prompt prefix **halved median CPU latency (5.6 s to 2.8 s)**.
- What did not help is kept too: synthetic noisy training data, and asking the model for a list of edits instead of the whole sentence.
