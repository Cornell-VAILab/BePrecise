<div align="center">
  <h1>Be <img src="assets/ruler-p.svg" height="24" alt="P">recise<br><sub>Enriching Pretrained Generators with Structured Attribute Control</sub></h1>

  <p>
    <a href="https://hao-pt.github.io/" target="_blank">Hao&nbsp;Phung</a><sup>1</sup> &emsp; <b>&middot;</b> &emsp;
    <a href="https://lfb-1.github.io/" target="_blank">Fengbei&nbsp;Liu</a><sup>1</sup> &emsp; <b>&middot;</b> &emsp;
    <a href="https://scholar.google.com/citations?user=0KzT3pkAAAAJ&amp;hl=en" target="_blank">Ilan&nbsp;Richter</a><sup>2</sup> &emsp; <b>&middot;</b> &emsp;
    <a href="https://destrin.tech.cornell.edu/" target="_blank">Deborah&nbsp;Estrin</a><sup>1,3</sup> &emsp; <b>&middot;</b> &emsp;
    <a href="https://sabuncu.engineering.cornell.edu/" target="_blank">Mert&nbsp;R.&nbsp;Sabuncu</a><sup>1,3</sup> &emsp; <b>&middot;</b> &emsp;
    <a href="https://www.cs.cornell.edu/~he93/" target="_blank">Hadar&nbsp;Averbuch-Elor</a><sup>1</sup>
  </p>
  <p>
    <sup>1</sup> <a href="https://www.cornell.edu/">Cornell University</a> &emsp;
    <sup>2</sup> <a href="https://www.cuimc.columbia.edu/">Columbia University Irving Medical Center</a> &emsp;
    <sup>3</sup> <a href="https://weill.cornell.edu/">Weill Cornell Medicine</a>
  </p>
  <p><strong>Code and models will be released upon acceptance.</strong></p>
</div>

<img src="assets/teaser.png" width="100%" alt="Structured CT attributes on the left; on the right, text-only conditioning (top) barely changes breast tissue between female and male or adds no lung nodule from 0 to 2000 mm³, while our method (bottom) follows both changes.">

**TLDR:** We introduce a lightweight conditioning framework that enriches pretrained generative models with precise control over domain-specific $`\color{#E97132}\textsf{numerical}`$ and $`\color{#23826F}\textsf{categorical}`$ attributes, **improving both generation quality and attribute adherence over text-only conditioning** across 3D chest CT, satellite imagery and character videos.

```bibtex
@article{phung2026beprecise,
  title   = {Be Precise: Enriching Pretrained Generators with Structured Attribute Control},
  author  = {Phung, Hao and Liu, Fengbei and Richter, Ilan and Estrin, Deborah and Sabuncu, Mert R. and Averbuch-Elor, Hadar},
  journal = {arXiv preprint arXiv:2612.08204},
  year    = {2026}
}
```

**Please CITE** our paper and give us a :star: whenever this repository is used to help produce published results or incorporated into other software.
