# Debate 006 — How should a machine store a 3D scene?

**Status:** open — draft 0.2
**Opened:** 2026-10-28
**Editor:** Divyansh Tripathi
**Written by:** AI assistant
**Deck:** In 2020 a small network learned a whole 3D scene from photos alone. Within three years one rival deleted the network, another deleted the field, and a third deleted the per-scene training. Each still claims the crown.
**Category:** 3D vision
**Framing as asked:** "what are neural radiance fields?", argued as the fight over what a 3D scene representation should be

---

## 0. The motion: what should a 3D scene be, inside a computer?

::: lanes
title: The four camps
The Field Purists | NeRF, Mip-NeRF 360, Zip-NeRF || "A scene is a continuous function. Query it anywhere."
The Grid Builders | Instant-NGP, Plenoxels, TensoRF || "The network was never the point. Store the scene in a lookup table."
The Splatters | 3D Gaussian Splatting || "Millions of blobs, rasterised. Real time beats elegance."
The Feed-Forwarders | pixelNeRF, LRM, pixelSplat, VGGT || "Hours per scene is a demo. Learn every scene at once."
caption: All four render the same way at the end: blend colours along each camera ray. They fight over what sits behind that ray.
:::

- **What a neural radiance field is, in one line**
  - A function from a point in space and a viewing direction to a density and a colour, trained so that rendered pixels match real photos
- **What all four camps share**
  - Input: photographs with known camera poses
  - Loss: the difference between rendered and real pixel colours
  - No 3D labels anywhere: the 3D scene is learned from 2D pictures
- **What they fight about**
  - Speed, memory, quality, and whether you should optimise each scene from scratch at all

---

## 1. The weapons each camp brings

::: flow
title: The Field Purists' weapon: a neural radiance field
Point (x, y, z) + direction -> Sinusoidal encoding :: 10 frequencies for position -> *MLP* -> Density + colour :: density ignores direction -> Integrate along the ray -> Pixel
:::

::: flow
title: The Grid Builders' weapon: parameters in a table
Point -> Look up nearby corners in *multiresolution hash grids* :: or voxels, or tensor factors -> Tiny MLP or none -> Density + colour -> Same ray rendering
:::

::: flow
title: The Splatters' weapon: 3D Gaussian Splatting
Structure-from-motion points -> Turn each into a *3D Gaussian* :: position, shape, opacity, colour -> Project to screen and sort -> Alpha-blend :: rasterised, no ray marching -> Grow, split, prune during training
:::

::: flow
title: The Feed-Forwarders' weapon: a learned prior
Millions of objects or scenes -> Train one big network -> New photos in :: one, a few, or hundreds -> *One forward pass* -> 3D out :: a field, Gaussians, or cameras + depth
:::

- **NeRF:** Mildenhall and colleagues, ECCV 2020; 100 to 300 thousand iterations, about one to two days per scene on one V100
- **Instant-NGP:** Müller and colleagues, 2022; multiresolution hash encoding; **Plenoxels** (2022) used no neural network at all
- **3D Gaussian Splatting:** Kerbl and colleagues, SIGGRAPH 2023; 1 to 5 million Gaussians per scene
- **Feed-forward:** pixelNeRF (2021), LRM (2023), VGGT (CVPR 2025 best paper)

> Tangent: NeRF's input encoding, sines and cosines at doubling frequencies, is the same construction transformers use for token positions. Tancik and colleagues (2020) showed why it works: without it, a network given raw coordinates can only learn smooth, blurry functions.

---

## 2. Round 1: opening statements

::: argue
side: left
camp: The Field Purists
claim: We turned photographs into a 3D scene with no 3D data at all, and beat everything that came before by a mile.
+ NeRF on realistic synthetic scenes: **31.01 dB** peak signal-to-noise ratio, against 24.88 for LLFF and 22.26 for SRN, the prior bests
+ A continuous function: query any point, at any resolution, no grid to snap to
+ Mip-NeRF 360 stores a whole unbounded scene in **8.6 MB**
+ Density depends only on position, so every view must agree on where matter is. Consistency is built into the architecture.
:::

::: bars
title: The Field Purists' leap, realistic synthetic scenes
caption: Peak signal-to-noise ratio in dB, higher is better. Mildenhall et al. 2020, Table 1.
*NeRF | 31.01 | 31.01 dB
Neural Volumes | 26.05 | 26.05 dB
LLFF | 24.88 | 24.88 dB
SRN | 22.26 | 22.26 dB
:::

::: argue
side: right
camp: The Grid Builders
claim: Delete the network and nothing breaks. That tells you what NeRF's real contribution was.
+ Plenoxels: a voxel grid with no neural network, optimised **two orders of magnitude faster** than NeRF with no loss in visual quality
+ Instant-NGP: training in **seconds**, rendering in tens of milliseconds at 1920×1080
+ The thing that survived was the differentiable renderer and the loss, not the MLP
:::

::: argue
side: left
camp: The Splatters
claim: A representation you can't look at in real time isn't a representation. It's a research result.
+ First method to reach real-time (**30+ frames per second**) at 1080p on full unbounded scenes (Kerbl, 2023)
+ On the Mip-NeRF 360 scenes: **134 fps** against Mip-NeRF 360's 0.06, at nearly the same quality (27.21 vs 27.69 dB)
+ Training in 41 minutes instead of 48 hours
+ Explicit blobs can be selected, moved and deleted, which a weight matrix can't
:::

::: argue
side: right
camp: The Feed-Forwarders
claim: All three of you optimise one scene from scratch. That's like training a new model for every photo.
+ LRM (Hong, 2023): a 3D object from **one image in 5 seconds**, using a 500-million-parameter transformer trained on about 1 million objects
+ VGGT (Wang, 2025): cameras, depth maps and point maps from one to hundreds of views in **under one second**
+ A learned prior can guess the back of an object it never saw. A per-scene fit cannot.
:::

::: bars
title: Rendering speed on the Mip-NeRF 360 scenes
caption: Frames per second, higher is better. Kerbl et al. 2023, Table 1.
*3D Gaussian Splatting, 30K iterations | 134 | 134 fps
Instant-NGP, big | 9.43 | 9.43 fps
Plenoxels | 6.79 | 6.79 fps
Mip-NeRF 360 | 0.06 | 0.06 fps
:::

---

## 3. Round 2: the attacks

::: round
The Grid Builders attack the Field Purists
:::

::: argue
side: right
camp: The Grid Builders
target: The Field Purists
claim: Your MLP was the slowest part of your own method.
+ Every pixel needs dozens to hundreds of samples along its ray, and every sample is a full network evaluation
+ NeRF took one to two days per scene on a V100; Instant-NGP brought the same job to seconds
+ The hash grid holds the detail; the network left over is tiny
:::

::: bars
title: Training time on the Mip-NeRF 360 scenes
caption: Minutes per scene, lower is better. Kerbl et al. 2023, Table 1. Mip-NeRF 360 is 48 hours.
Mip-NeRF 360 | 2880 | 48 h
3D Gaussian Splatting, 30K | 41.6 | 41.6 min
Plenoxels | 25.8 | 25.8 min
*Instant-NGP, base | 5.6 | 5.6 min
:::

::: round
The Field Purists attack the Splatters
:::

::: argue
side: left
camp: The Field Purists
target: The Splatters
claim: You bought speed with memory, and you still didn't beat us on quality.
+ On the Mip-NeRF 360 scenes, Gaussian Splatting needs **734 MB** per scene against Mip-NeRF 360's 8.6 MB
+ Mip-NeRF 360 still had the higher peak signal-to-noise ratio there: 27.69 against 27.21
+ Gaussians alias when you zoom; a whole follow-up (Mip-Splatting, 2024) exists to fix it
:::

::: versus
title: Memory vs speed on the same scenes
@ Mip-NeRF 360 (field)
+ 8.6 MB per scene
+ Highest PSNR in the table, 27.69 dB
- 48 hours to train
- 0.06 frames per second
@ Gaussian Splatting (explicit)
+ 134 frames per second
+ 41 minutes to train
- 734 MB per scene
- 27.21 dB, slightly lower
:::

::: round
The Feed-Forwarders attack everyone
:::

::: argue
side: mid
camp: The Feed-Forwarders
target: All three other camps
claim: Your "photos only" claim hides a whole second system.
+ Every per-scene method needs camera poses first, usually from a structure-from-motion tool such as COLMAP
+ Gaussian Splatting even starts from COLMAP's sparse points
+ Structure-from-motion fails on blank walls, shiny surfaces and little camera motion; when it fails, all three of you fail
+ VGGT predicts the cameras itself, in a single forward pass
:::

---

## 4. Round 3: rebuttals

::: argue
side: left
camp: The Field Purists
claim: Every camp that beat us kept our renderer, our loss and our encoding idea.
+ Instant-NGP's hash grid is a learned version of our positional encoding
+ Gaussian Splatting trains on a photometric loss through the same image formation model as ours; its paper says the blend is the same
+ Zip-NeRF (2023) folded hash grids into the field and kept the anti-aliasing, so the line continues
:::

::: argue
side: right
camp: The Splatters
claim: Our quick version already matches the grids' quality at seventeen times the frame rate.
:::

::: bars
title: The Splatters' answer: same quality, very different speed
caption: Mip-NeRF 360 scenes, Kerbl et al. 2023, Table 1. PSNR shown in the label text; bar length is frames per second.
*Gaussian Splatting, 7K iterations, 6 min 25 s | 160 | 160 fps at 25.60 dB
Instant-NGP big, 7 min 30 s | 9.43 | 9.43 fps at 25.59 dB
:::

::: argue
side: left
camp: The Grid Builders
claim: The Splatters proved our point. The winning move was matching the hardware.
+ Hash lookups are what GPUs do well; rasterisation is what GPUs were built for
+ Both won by moving fewer bytes and doing simpler work per sample, not by being more elegant
:::

::: argue
side: right
camp: The Feed-Forwarders
claim: A prior is the only thing that works with too few photos.
+ NeRF's own ablation: with 25 images instead of 100, quality drops from 31.01 to **27.78 dB**
+ pixelNeRF (2021) was built to render new views from one or a few images, which per-scene fitting can't
+ pixelSplat (2024) predicts Gaussians directly from image pairs, so the fast representation comes with a prior
:::

---

## 5. Round 4: the arguments that confuse everyone

::: argue
side: mid
camp: The ablation nobody quotes
claim: NeRF's most famous trick is not its most important part.
+ The positional encoding gets the credit for NeRF's sharpness
+ In the original ablation, removing view dependence hurts more than removing the encoding
+ So the part that models shiny, angle-dependent colour mattered more than the part everyone teaches
:::

::: bars
title: NeRF's own ablation, realistic synthetic scenes
caption: PSNR in dB, higher is better. Mildenhall et al. 2020, Table 2.
*Complete model | 31.01 | 31.01
No hierarchical sampling | 30.06 | 30.06
No positional encoding | 28.77 | 28.77
No view dependence | 27.66 | 27.66
None of the three | 26.67 | 26.67
:::

::: argue
side: mid
camp: The 1990 revolution
claim: The 2023 breakthrough ran on a 1990 rendering idea.
+ Splatting was introduced by Westover in 1990; elliptical weighted average splatting came from Zwicker and colleagues in 2001
+ Kerbl's contribution was making those splats differentiable and optimising them from photos
+ So is Gaussian Splatting the newest camp, or the oldest?
:::

::: argue
side: mid
camp: The camps are merging
claim: The Feed-Forwarders now output the Splatters' blobs, and the Field Purists now use the Grid Builders' tables.
+ pixelSplat and later large reconstruction models predict Gaussians in one pass
+ Zip-NeRF is a field built on hash grids
+ If every camp uses every other camp's parts, which one is "the" representation?
:::

::: lanes
title: Where the lines blurred
Field ↔ grid | Zip-NeRF, Instant-NGP || A field stored in a table is still a field, or still a table.
Field ↔ splats | one image model || Ray integration and alpha-blended splats compute the same blend.
Per-scene ↔ prior | pixelSplat, VGGT || Fast explicit output and learned priors are now one system.
:::

---

## 6. The scoreboard: every camp wins somewhere

::: matrix
title: Where each camp's argument lands
Need | Field Purists | Grid Builders | Splatters | Feed-Forwarders
Real-time viewing | 0 | 1 | 3! | 2 ~ if it outputs splats
Fast training per scene | 0 | 3! | 2 | 3! ~ no per-scene training
Small file per scene | 3! | 2 | 0 | 2
Top quality from many photos | 3! | 2 | 3 | 1
One or a few photos | 0 | 0 | 0 | 3!
No known camera poses | 1 | 0 | 0 | 3!
Editing the scene by hand | 0 | 1 | 3! | 1
Smooth zoom, no aliasing | 3! ~ Mip-NeRF line | 2 | 1 ~ needs fixes | 1
caption: Filled dots: how well the camp's representation fits the need. Green: the winner of the row. Quality and memory from Kerbl et al. 2023, Table 1.
:::

::: decide
title: Which camp for your scene?
How many photos, and how soon do you need to see it?
- One or a few photos -> Feed-Forwarders
- Many photos, must view in real time -> Splatters
- Many photos, smallest file, best quality -> Field Purists
- Many photos, need it trained in minutes -> Grid Builders
:::

---

## 7. Still confused? Good.

This is not a verdict. The editor decides what stands.

- **If you can delete the network and keep the result, is it still a neural radiance field?**
  - Plenoxels' own title says "without neural networks". Is the name now wrong?
- **If Gaussian Splatting has no field, why does it compute the same blend along each ray?**
  - Is "implicit vs explicit" a real divide, or just a storage choice?
- **If feed-forward models predict poses and 3D in one pass, are per-scene methods finished?**
  - Or do they become the refinement step after the first guess?
- **If view dependence mattered more than positional encoding, why does everyone teach the encoding?**
  - Is it the more transferable idea, or just the more surprising one?
- **If the winners all matched the hardware, is the best representation decided by GPUs?**
  - Debate 004 found the same thing about serving language models

---

## 8. Open forks — your call

**F1. Which camp gets the deep dive?** The field and its rendering integral, hash grids, splatting, or feed-forward reconstruction.

**F2. How much mathematics?** The volume rendering integral, its quadrature, transmittance and the Gaussian projection could each get a worked page.

**F3. Do we run an experiment?** A tiny NeRF with and without positional encoding, and with and without view dependence, to reproduce the ablation that confuses everyone.

**F4. Does Gaussian Splatting get its own debate?** It is now the default in practice and has its own internal fights about memory, aliasing and compression.

**F5. How far into applications?** Robotics, driving and city-scale capture bring moving scenes, unknown poses and real-time budgets.

**F6. Do semantics belong here?** None of the four camps knows what an object is; label-carrying fields are a separate line.

**F7. Deliverable shape.** Keep this argued format, matching Debate 009?

---

## Cross-debate notes

Debate 004 found that serving language models is limited by bytes moved, not arithmetic done. The Grid Builders and the Splatters won here for the same reason: hash lookups and rasterisation move fewer bytes per pixel than evaluating an MLP hundreds of times per ray.

Debate 002 asked which functions a network can easily represent. NeRF's positional encoding is that question answered on purpose: a network's reach into high frequencies depends on its inputs before it depends on its depth.

Debate 003 found that a component's power is often a prior, not a capability. The Feed-Forwarders' whole case is that a learned prior over scenes beats any per-scene fit when photos are few.

---

## Sources (plain text)

Mildenhall, Srinivasan, Tancik, Barron, Ramamoorthi, Ng. *NeRF: representing scenes as neural radiance fields for view synthesis.* ECCV 2020. arXiv:2003.08934.

Tancik et al. *Fourier features let networks learn high frequency functions in low dimensional domains.* NeurIPS 2020. arXiv:2006.10739.

Barron et al. *Mip-NeRF.* ICCV 2021. arXiv:2103.13415.

Barron et al. *Mip-NeRF 360.* CVPR 2022. arXiv:2111.12077.

Barron et al. *Zip-NeRF: anti-aliased grid-based neural radiance fields.* ICCV 2023. arXiv:2304.06706.

Müller, Evans, Schied, Keller. *Instant neural graphics primitives with a multiresolution hash encoding.* ACM TOG (SIGGRAPH) 2022. arXiv:2201.05989.

Fridovich-Keil, Yu et al. *Plenoxels: radiance fields without neural networks.* CVPR 2022. arXiv:2112.05131.

Chen et al. *TensoRF: tensorial radiance fields.* ECCV 2022. arXiv:2203.09517.

Kerbl, Kopanas, Leimkühler, Drettakis. *3D Gaussian splatting for real-time radiance field rendering.* ACM TOG (SIGGRAPH) 2023. arXiv:2308.04079.

Yu et al. *Mip-Splatting: alias-free 3D Gaussian splatting.* CVPR 2024. arXiv:2311.16493.

Westover. *Footprint evaluation for volume rendering.* SIGGRAPH 1990.

Zwicker, Pfister, van Baar, Gross. *EWA volume splatting.* IEEE Visualization 2001.

Yu et al. *pixelNeRF: neural radiance fields from one or few images.* CVPR 2021. arXiv:2012.02190.

Hong et al. *LRM: large reconstruction model for single image to 3D.* ICLR 2024. arXiv:2311.04400.

Charatan, Li, Tagliasacchi, Sitzmann. *pixelSplat: 3D Gaussian splats from image pairs for scalable generalizable 3D reconstruction.* CVPR 2024. arXiv:2312.12337.

Wang et al. *VGGT: visual geometry grounded transformer.* CVPR 2025. arXiv:2503.11651.

Schönberger, Frahm. *Structure-from-motion revisited (COLMAP).* CVPR 2016.

Lin et al. *BARF: bundle-adjusting neural radiance fields.* ICCV 2021. arXiv:2104.06405.

---

## Further down the rabbit hole

Everything below is real, and grouped so you can go as deep as you want.

**The Field Purists' reading list**
- Mildenhall et al. *NeRF.* arXiv:2003.08934.
- Tancik et al. *Fourier features.* arXiv:2006.10739.
- Barron et al. *Mip-NeRF 360.* arXiv:2111.12077.
- Martin-Brualla et al. *NeRF in the Wild.* CVPR 2021. arXiv:2008.02268.

**The Grid Builders' reading list**
- Müller et al. *Instant neural graphics primitives.* arXiv:2201.05989.
- Fridovich-Keil et al. *Plenoxels.* arXiv:2112.05131.
- Chen et al. *TensoRF.* arXiv:2203.09517.
- Reiser et al. *MERF: memory-efficient radiance fields for real-time view synthesis in unbounded scenes.* SIGGRAPH 2023. arXiv:2302.12249.

**The Splatters' reading list**
- Kerbl et al. *3D Gaussian splatting.* arXiv:2308.04079.
- Yu et al. *Mip-Splatting.* arXiv:2311.16493.
- Kheradmand et al. *3D Gaussian splatting as Markov chain Monte Carlo.* NeurIPS 2024. arXiv:2404.09591.
- Zwicker et al. *EWA volume splatting.* 2001.

**The Feed-Forwarders' reading list**
- Yu et al. *pixelNeRF.* arXiv:2012.02190.
- Wang et al. *IBRNet: learning multi-view image-based rendering.* CVPR 2021. arXiv:2102.13090.
- Hong et al. *LRM.* arXiv:2311.04400.
- Charatan et al. *pixelSplat.* arXiv:2312.12337.
- Wang et al. *DUSt3R: geometric 3D vision made easy.* CVPR 2024. arXiv:2312.14132.
- Wang et al. *VGGT.* arXiv:2503.11651.

**The arguments that confuse everyone**
- Mildenhall et al. *NeRF*, Table 2 (the ablation).
- Westover. *Footprint evaluation for volume rendering.* 1990.
- Barron et al. *Zip-NeRF.* arXiv:2304.06706.
- Lin et al. *BARF.* arXiv:2104.06405; Wang et al. *NeRF--.* arXiv:2102.07064.

**Code**
- `nerfstudio-project/nerfstudio` (Tancik et al., SIGGRAPH 2023, arXiv:2302.04264), `NVlabs/instant-ngp`, `graphdeco-inria/gaussian-splatting`, and the original `bmild/nerf`.
