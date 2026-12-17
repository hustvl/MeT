<p align="center">
  <a href="assets/met-memory-scaling-loop.gif"><img src="assets/met-memory-scaling-loop.gif" width="820" alt="MeT — A new axis of scaling. Four purple memory stages grow wider while the twelve blue Transformer blocks stay fixed."></a>
</p>

<h1 align="center">Native Scalable Memory Models with Transformers</h1>

<p align="center"><em><strong> MeT makes native visual memory an independently scalable architectural resource, establishing two scaling trends with compact states and low computational overhead</strong></em></p>

<p align="center">
  <a href="https://ziyangxu.top/">Ziyang&nbsp;Xu</a><sup>1</sup>,
  Lucia&nbsp;Cascone<sup>2</sup>,
  Aniello&nbsp;Castiglione<sup>2</sup>,
  Michele&nbsp;Nappi<sup>2</sup>,
  Wenyu&nbsp;Liu<sup>1</sup>,
  Xinggang&nbsp;Wang<sup>1</sup><a href="mailto:xgwang@hust.edu.cn" aria-label="Email Xinggang Wang, corresponding author">✉</a>
</p>

<p align="center">
  <sup>1</sup> Huazhong University of Science and Technology &nbsp;·&nbsp;
  <sup>2</sup> University of Salerno<br>
  ✉: Corresponding Author
</p>

<p align="center">
  <a href="https://arxiv.org/abs/2611.37432"><img src="https://img.shields.io/badge/arXiv-2611.37432-b31b1b?logo=arxiv&amp;logoColor=white" alt="arXiv:2611.37432"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache_2.0-blue" alt="License: Apache 2.0"></a>
  <a href="https://hustvl.github.io/MeT/"><img src="https://img.shields.io/badge/Project_Page-https%3A%2F%2Fhustvl.github.io%2FMeT-purple" alt="Project Page: MeT"></a>
</p>

<p align="center">
  <a href="assets/met-overview.webp"><img src="assets/met-overview.webp" width="520" alt="Figure 1. MeT carries visual state across frames and scales model size and memory capacity independently."></a>
</p>

<p align="center">
  <a href="assets/met-qualitative.webp"><img src="assets/met-qualitative.webp" width="820" alt="Figure 6. THUMOS14 framewise action scores and SSv2 clip-level predictions for ViT-Large, TRecViT-Large, and MeT-Large."></a>
</p>

## What MeT Can Bring

**Give visual models a memory you can scale.** Understanding what is happening now often depends on what happened before. MeT brings that context into the visual model itself and makes memory capacity an explicit architectural choice.

- **A new axis for scaling visual models.** MeT lets you increase memory capacity while keeping the spatial backbone's width and depth fixed. Our studies show that wider memory improves accuracy, and larger MeT models provide complementary gains. This opens a design space in which perception capacity and memory capacity can be explored separately and together.

- **Memory that shapes how the model sees.** As each frame arrives, MeT updates internal states and feeds retained context back into visual features at multiple depths. Past observations actively shape the current representation. This is what *native visual memory* means in MeT: persistent context participates in the model's own feature computation.

- **Persistent context with a bounded state footprint.** For a chosen architecture and memory width, each video stream carries a fixed-size state as more frames arrive. Widening that state improves accuracy with nearly unchanged per-frame latency on THUMOS14. Memory becomes a practical resource to scale, with compact states and low computational overhead.

- **A foundation to build on.** MeT builds on pretrained ViTs, giving researchers a familiar starting point for designing models with persistent visual context. For research in streaming perception, embodied AI, and multimodal systems, it offers an architecture for exploring how visual memory should be represented, updated, and scaled.

**MeT expands visual model scaling to include the capacity to retain and use visual context.**

## Highlights

- **Native visual memory as an independently scalable architectural resource.** Memory Transformer (MeT) interleaves ViT blocks with recurrent stages that carry token histories across frames and feed them back into spatial computation through residual readouts. The recurrent width sets memory capacity independently of the backbone's width and depth. The retained state stays bounded as the input sequence grows.

  <p align="center">
    <a href="assets/met-architecture.webp"><img src="assets/met-architecture.webp" width="800" alt="Figure 3. The MeT architecture and the four token memory designs compared in the paper."></a>
  </p>

- **Two complementary scaling trends.** Across **three model sizes and 15 memory capacity configurations**, wider recurrent states consistently improve accuracy on THUMOS14 and SSv2 at fixed backbones and memory layouts. Larger MeT models deliver further gains, including at matched memory widths.

  <p align="center">
    <a href="assets/met-memory-scaling.webp"><img src="assets/met-memory-scaling.webp" width="800" alt="Figure 5. Accuracy and resource measurements for memory capacity and model size scaling across MeT-Small, MeT-Base, and MeT-Large."></a>
  </p>

- **Compact states and low computational overhead.** Within each model size, widening memory changes THUMOS14 latency by at most **0.03 ms per frame**. MeT-Small surpasses ViT-Large on both benchmarks with **less than one-tenth of its parameters and per-frame FLOPs**. On THUMOS14, MeT-Large retains **92.7% less persistent state** and runs causal framewise inference **about 3.0× as fast** as TRecViT-Large.

  <p align="center">
    <a href="assets/met-size-comparison.webp"><img src="assets/met-size-comparison.webp" width="800" alt="Figure 2. Matched-size comparisons with ViT and accuracy and efficiency comparisons with other methods."></a>
  </p>

- **Design studies and benchmark validation.** We characterize the memory mechanisms, token inputs, insertion depths, and stage layouts that support scaling. With the same spatial backbone and ImageNet-1K initialization, MeT-Large outperforms ViT-Large by **6.69 mAP** on THUMOS14 and **26.91 Top-1 accuracy** on SSv2.

  <p align="center">
    <a href="assets/met-thumos14-comparison.webp"><img src="assets/met-thumos14-comparison.webp" width="820" alt="Table 5. Accuracy and inference efficiency for causal action recognition on THUMOS14."></a>
  </p>

  <p align="center">
    <a href="assets/met-ssv2-comparison.webp"><img src="assets/met-ssv2-comparison.webp" width="820" alt="Table 6. Accuracy and inference efficiency for video classification on SSv2."></a>
  </p>

## News

- **November 30, 2026**: 🔥🔥 We’ve released the first public version of the [MeT paper](https://arxiv.org/abs/2611.37432).

- **November 27, 2026**: 🔥🔥 We’ve launched the [MeT project page](https://hustvl.github.io/MeT/). Take a look at the interactive scaling charts, detailed results, and visual showcases. Stay tuned for more updates. ☕

## Todo

- [ ] Release a simple PyTorch implementation of MeT.
- [ ] Release weights for all MeT model sizes.
- [ ] Release the MeT training scripts.
- [ ] Release the MeT inference and evaluation scripts.

Code and model weights will be released upon acceptance.

## Citation

```bibtex
@misc{xu2026met,
  title         = {Native Scalable Memory Models with Transformers},
  author        = {Xu, Ziyang and Cascone, Lucia and Castiglione, Aniello
                   and Nappi, Michele and Liu, Wenyu and Wang, Xinggang},
  year          = {2026},
  eprint        = {2611.37432},
  archivePrefix = {arXiv},
  primaryClass  = {cs.CV},
  url           = {https://arxiv.org/abs/2611.37432}
}
```
