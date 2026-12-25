<div align="center">

<img src="docs/assets/mark.svg" height="48" alt="ReferAnything">

# ReferAnything

### Free-form Visual Grounding with Latent Reasoning and Parallel Decoding

<p>
  <a href="https://v-insight-ai.github.io/ReferAnything"><img src="https://img.shields.io/badge/🌐%20Project%20Page-ReferAnything-2563EB?style=flat-square" alt="Project Page"></a>
  <!-- Replace href below with https://arxiv.org/abs/XXXX.XXXXX once uploaded -->
  <a href="#news"><img src="https://img.shields.io/badge/📄%20Paper%20-Coming%20Soon-b53f4c?style=flat-square" alt="Paper (arXiv)"></a>
  <!-- Replace href below with Hugging Face model links once released -->
  <a href="#news"><img src="https://img.shields.io/badge/🤗%20HF%20Models%20-Coming%20Soon-cb8625?style=flat-square" alt="Hugging Face Models - Coming Soon"></a>
</p>

<p>
  <a href="#key-highlights"><b>Highlights</b></a> ·
  <a href="#architecture-method"><b>Method</b></a> ·
  <a href="#experimental-results"><b>Results</b></a> ·
  <a href="#citation"><b>Citation</b></a>
</p>

</div>

> **ReferAnything** is a unified grounding foundation model that views visual grounding as visual evidence extraction and recovers target coordinates through parallel decoding. Specifically, **Anchor-Grounded Latent Reasoning (AGLR)** uses a coarse patch-level anchor to trigger the generation of continuous visual latents that define a region state, preserving region information through explicit visual and spatial supervision. **State-Guided Parallel Decoding (SGPD)** then recovers all target boxes in parallel through four geometry-constrained decision rounds, eliminating cross-box autoregression and making coordinate-decoding depth independent of the number of boxes. In addition, **dual-teacher on-policy self-distillation** provides step-level supervision beyond GRPO's response-level rewards via referring and geometry teachers. Extensive experiments across **more than 30 benchmark settings** spanning object detection, referring expression comprehension, visual-prompt grounding, object pointing, multi-image grounding, multi-turn grounding, trajectory-level grounding, OCR, layout grounding, and GUI grounding show that ReferAnything achieves the best results among the evaluated models on multiple benchmarks.

<p align="center">
  <a href="assets/teaser.webp"><img src="assets/teaser.webp" alt="Overview of ReferAnything for diverse free-form grounding tasks" width="100%"></a>
</p>

---

<a id="news"></a>

## 📢 News

- **[2026-12-26]** Released the [ReferAnything Project Page](https://v-insight-ai.github.io/ReferAnything) and paper.

---

<a id="key-highlights"></a>

## ✨ Key Highlights

- **Unified Free-Form Visual Grounding Framework.** We introduce **ReferAnything** (2B and 4B, built on Qwen3-VL-2B-Instruct and Qwen3-VL-4B-Instruct), a unified grounding foundation model that formulates free-form visual grounding as visual evidence extraction followed by parallel coordinate decoding, supporting both precise object perception and complex relational reasoning.
- **Anchor-Grounded Latent Reasoning (AGLR).** Uses a coarse patch-level spatial anchor (`<P_c>`) to trigger the generation of continuous visual latents (`<|latent|>`) that define a region state. Explicit visual and spatial supervision is utilized via an auxiliary region decoder during training to preserve region-specific visual and spatial information, allowing each state to guide coordinate decoding or serve as visual evidence for subsequent grounding.
- **State-Guided Parallel Decoding (SGPD) & Distance-Aware Supervision.** Recovers all target boxes in parallel through four geometry-constrained decision rounds, with each box conditioned on its corresponding region state and reasoning context. This eliminates cross-box autoregression and makes coordinate-decoding depth independent of the number of boxes. Gaussian distributions centered on ground-truth coordinates provide distance-aware supervision, aligning discrete coordinate decisions with continuous geometry.
- **Dual-Teacher On-Policy Self-Distillation.** Provides step-level supervision beyond GRPO's response-level rewards. Two teachers with shared parameters guide target selection and coordinate prediction along student-generated trajectories: the **referring teacher** guides spatial anchor selection, while the **geometry teacher** uses ground-truth boxes to refine region latents and produce corrected coordinate distributions.
- **Strong Performance Across More Than 30 Benchmark Settings.** Evaluated across general object detection, referring expression comprehension, visual-prompt grounding, object pointing, multi-image grounding, multi-turn grounding, trajectory-level grounding, layout grounding, OCR, and GUI grounding, ReferAnything achieves the best results among the evaluated models on multiple benchmarks.

---

<a id="architecture-method"></a>

## 🏗️ Architecture & Method

ReferAnything builds an interleaved text-latent grounding trajectory with **Anchor-Grounded Latent Reasoning (AGLR)**, then uses **State-Guided Parallel Decoding (SGPD)** to decode all target boxes in parallel conditioned on their corresponding region states and reasoning context through geometry-constrained refinement.

<p align="center">
  <a href="docs/assets/method.webp"><img src="docs/assets/method.webp" alt="ReferAnything architecture: Anchor-Grounded Latent Reasoning (AGLR), State-Guided Parallel Decoding (SGPD), and Patch Anchors with Distance-Aware Loss" width="100%"></a>
</p>


- **Anchor-Grounded Latent Reasoning (AGLR).** AGLR autoregressively generates textual responses interleaved with region states, conditioned on the input images and query. For each region, the model predicts a coarse patch-level spatial anchor (`<P_c>`, on a $5\times 5$ grid) that triggers the generation of $M=2$ continuous visual latents (`<|latent|>`) in hidden space, fed directly back as continuous input embeddings. An **auxiliary region decoder** (used only during training) reconstructs target-region visual features via cross-attention and predicts bounding boxes from the concatenated latents, providing explicit visual and spatial supervision so that region states preserve instance-level details for object perception and retain evidence from reference objects for subsequent grounding.
- **State-Guided Parallel Decoding (SGPD).** Given the text-latent trajectory generated by AGLR, SGPD inserts a coordinate block after each region state and decodes all blocks in parallel over 1,000 dedicated coordinate tokens (`<b_000>`–`<b_999>`). A **state-aware attention mask** isolates the coordinate blocks while allowing each block to attend to its corresponding region state and reasoning context, with bidirectional attention within each block. At inference, all coordinate blocks are initialized with four mask tokens and decoded simultaneously across **four geometry-constrained decision rounds** (enforcing $x_1 < x_2$ and $y_1 < y_2$), eliminating cross-box autoregression and making coordinate-decoding depth independent of the number of boxes.
- **Distance-Aware Geometry Supervision.** During training, we randomly mask one to four coordinates in each block and use Gaussian target distributions ($\sigma=1.0$ in coordinate-bin units) centered on each ground-truth coordinate instead of one-hot labels, aligning discrete coordinate decisions with continuous geometry.

---

<a id="experimental-results"></a>

## 🏆 Experimental Results

We evaluate ReferAnything across more than 30 visual grounding benchmark settings spanning object detection, referring expression comprehension, visual-prompt grounding, object pointing, multi-image grounding, multi-turn grounding, trajectory-level grounding, OCR, layout grounding, and GUI grounding, showing that it achieves the best results among the evaluated models on multiple benchmarks.


<details>
<summary><b>1. General Object Detection</b> (COCO, LVIS, OdinW-13)</summary>
<br>
<p align="center">
  <a href="assets/tables/table_03_detection.png"><img src="assets/tables/table_03_detection.png" alt="Results on COCO, LVIS, and OdinW-13" width="100%"></a>
</p>
<p align="center"><em>Table 3. Performance on general object detection benchmarks COCO, LVIS, and OdinW-13. Best results are in bold, and second-best results are underlined.</em></p>
</details>

<details>
<summary><b>2. Referring Expression Comprehension</b> (RefCOCO/+/g, Ref-L4, GroundingME, Ref-Adv-s, PR-Bench, ReasonSeg, gRefCOCO, HumanRef, PBench)</summary>
<br>
<p align="center">
  <a href="assets/tables/table_04_referring_single.png"><img src="assets/tables/table_04_referring_single.png" alt="Results on RefCOCO, RefCOCO+, RefCOCOg, and Ref-L4" width="100%"></a>
</p>
<p align="center"><em>Table 4. Performance on single-object referring expression comprehension benchmarks RefCOCO, RefCOCO+, RefCOCOg, and Ref-L4.</em></p>
<br>
<p align="center">
  <a href="assets/tables/table_05_referring_complex.png"><img src="assets/tables/table_05_referring_complex.png" alt="Results on GroundingME, Ref-Adv-s, PR-Bench, ReasonSeg, gRefCOCO, and HumanRef" width="100%"></a>
</p>
<p align="center"><em>Table 5. Performance on GroundingME, Ref-Adv-s, PR-Bench, ReasonSeg, gRefCOCO, and HumanRef.</em></p>
<br>
<p align="center">
  <a href="assets/tables/table_06_pbench.png"><img src="assets/tables/table_06_pbench.png" alt="Results on PBench" width="85%"></a>
</p>
<p align="center"><em>Table 6. Performance on PBench (Levels 0–4 and average).</em></p>
</details>

<details>
<summary><b>3. Visual-Prompt Grounding</b> (COCO, LVIS — Box & Point Prompt)</summary>
<br>
<p align="center">
  <a href="assets/tables/table_07_visual_prompt.png"><img src="assets/tables/table_07_visual_prompt.png" alt="Results on visual-prompt grounding benchmarks COCO and LVIS" width="100%"></a>
</p>
<p align="center"><em>Table 7. Performance on visual-prompt grounding benchmarks COCO and LVIS under box and point prompts.</em></p>
</details>

<details>
<summary><b>4. Object Pointing</b> (COCO, LVIS, Point-Bench)</summary>
<br>
<p align="center">
  <a href="assets/tables/table_08_pointing.png"><img src="assets/tables/table_08_pointing.png" alt="Results on COCO, LVIS, and Point-Bench" width="100%"></a>
</p>
<p align="center"><em>Table 8. Performance on object pointing benchmarks COCO, LVIS, and Point-Bench.</em></p>
</details>

<details>
<summary><b>5. Multi-image Grounding</b> (MIG-Bench)</summary>
<br>
<p align="center">
  <a href="assets/tables/table_09_multi_image.png"><img src="assets/tables/table_09_multi_image.png" alt="Results on MIG-Bench" width="100%"></a>
</p>
<p align="center"><em>Table 9. Performance on the multi-image grounding benchmark MIG-Bench.</em></p>
</details>

<details>
<summary><b>6. Multi-turn Grounding</b> (RegionDial-Bench)</summary>
<br>
<p align="center">
  <a href="assets/tables/table_10_multi_turn.png"><img src="assets/tables/table_10_multi_turn.png" alt="Results on RegionDial-Bench" width="100%"></a>
</p>
<p align="center"><em>Table 10. Performance on the multi-turn grounding benchmark RegionDial-Bench (RefCOCO+ and RefCOCOg).</em></p>
</details>

<details>
<summary><b>7. Trajectory-level Grounding</b> (ReferFlow-Bench)</summary>
<br>
<p align="center">
  <a href="assets/tables/table_11_trajectory.png"><img src="assets/tables/table_11_trajectory.png" alt="Results on ReferFlow-Bench" width="100%"></a>
</p>
<p align="center"><em>Table 11. Performance on the trajectory-level grounding benchmark ReferFlow-Bench.</em></p>
</details>

<details>
<summary><b>8. Layout Grounding</b> (DocLayNet, M6Doc)</summary>
<br>
<p align="center">
  <a href="assets/tables/table_12_layout.png"><img src="assets/tables/table_12_layout.png" alt="Results on DocLayNet and M6Doc" width="85%"></a>
</p>
<p align="center"><em>Table 12. Performance on document layout grounding benchmarks DocLayNet and M6Doc.</em></p>
</details>

<details>
<summary><b>9. OCR</b> (ICDAR2015, TotalText)</summary>
<br>
<p align="center">
  <a href="assets/tables/table_13_ocr.png"><img src="assets/tables/table_13_ocr.png" alt="Results on ICDAR2015 and TotalText" width="85%"></a>
</p>
<p align="center"><em>Table 13. Performance on OCR benchmarks ICDAR2015 and TotalText.</em></p>
</details>

<details>
<summary><b>10. GUI Grounding</b> (ScreenSpot-v2, OSWorld-G, ScreenSpot-Pro)</summary>
<br>
<p align="center">
  <a href="assets/tables/table_14_gui_screenspot_v2_osworld_g.png"><img src="assets/tables/table_14_gui_screenspot_v2_osworld_g.png" alt="Results on ScreenSpot-v2 and OSWorld-G" width="85%"></a>
</p>
<p align="center"><em>Table 14. Performance on GUI grounding benchmarks ScreenSpot-v2 and OSWorld-G.</em></p>
<br>
<p align="center">
  <a href="assets/tables/table_15_gui_screenspot_pro.png"><img src="assets/tables/table_15_gui_screenspot_pro.png" alt="Results on ScreenSpot-Pro" width="100%"></a>
</p>
<p align="center"><em>Table 15. Performance on the GUI grounding benchmark ScreenSpot-Pro.</em></p>
</details>

---

## ✉️ Contact

[tyigao@stu.xjtu.edu.cn](mailto:tyigao@stu.xjtu.edu.cn)

---

<a id="citation"></a>

## 📖 Citation

```bibtex
@unpublished{pan2026referanything,
  title = {{ReferAnything}: Free-form Visual Grounding with Latent Reasoning and Parallel Decoding},
  author = {Yi Pan and Tianyi Gao and Chuyi Wang and Zhengda Zhou and Changwei Lin and Zihan He and Daliang Xu and Weijie Zhu and Xin Wei and Zhiyu Lin and Kaicheng Yang and Hongbo Sun and Xuyang Zhou and Ye Yuan and Han Fang and Hao Sun},
  year = {2026},
  note = {Manuscript}
}
```
