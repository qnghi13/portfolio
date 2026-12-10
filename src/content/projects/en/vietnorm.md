---
title: VietNorm — Vietnamese Social-Media Text Normalization
slug: vietnorm
lang: en
order: 4
status: in-progress
summary: Turning teencode, abbreviations and missing diacritics into standard Vietnamese — comparing seq2seq models with small LLMs fine-tuned by QLoRA.
metrics: []
tech: [Python, BARTpho, ViT5, Qwen2.5, QLoRA]
github: https://github.com/qnghi13/VietNorm
---

## Problem

Vietnamese social-media text is full of teencode, abbreviations and missing diacritics — "z anh mua dthoai mới cho em nha" should read "vậy anh mua điện thoại mới cho em nha". Downstream NLP models break on this noise.

## Approach

- Compare **seq2seq models (BARTpho, ViT5)** against **small LLMs fine-tuned with QLoRA** (Qwen2.5-1.5B-Instruct, with a 7B option).
- Trained and evaluated on the **ViLexNorm** dataset (EACL 2024); packaged as a Python library.

## Results

Work in progress — results will be published in the repository once experiments finish.
