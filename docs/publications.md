# Research

The publications and prototypes below cover broader CIDT work. The immediate research priority is [CIDT-Bench](cidt-bench.md), a separate benchmark program. Victor Cao’s published ASSIP evaluation is historical context, not a result from CIDT-Bench.
CIDT research spans system logs, physical infrastructure, scheduling and operator decisions. The journal article below benchmarks log interpretation. The three project abstracts appeared in George Mason University's *Journal of Student-Scientists' Research*.

Victor Cao and Emily Ma were high-school interns who worked with GMU through its summer ASSIP program. Their projects below connect infrastructure modeling, monitoring and AI research.

## Yahya Masri · Benchmarking system log interpretation
[Benchmarking Small Language Models and Small Reasoning Language Models on System Log Severity Classification](https://doi.org/10.3390/computers15070430) · *Computers*, 15(7), 430 · July 7, 2026

**Authors** — Yahya Masri, Emily Ma, Zifu Wang, Joseph Rogers and Chaowei Yang.

Linux already assigns severity labels to system logs. The team used those labels to test whether small models could infer the operational significance of a message from its content. The dataset contained 46,774 unique entries from production Linux servers.

The study compared nine models under three conditions. Zero-shot prompts provided the task alone, few-shot prompts supplied examples, and retrieval-augmented generation (RAG) supplied examples selected for the current message.

| Finding | Result |
| --- | --- |
| Highest classification accuracy | Qwen3-4B with RAG, 95.64% |
| Effect of retrieval on Gemma3-1B | Accuracy rose from 20.25% to 85.28% |
| Processing time | Most Gemma and Llama variants took under 1.2 seconds per log. Phi-4-Mini-Reasoning took over 228 seconds. |

Retrieval hurt several reasoning models. For CIDT, choosing a model requires measuring how accurately it interprets messages and whether it can keep up with incoming logs. The benchmark leaves a separate question open. Can those messages explain an actual service outage?

## Emily Ma · Building the twin
[Digital Twin Framework for Real-Time Computing Infrastructure Monitoring](https://journals.gmu.edu/jssr/article/view/5353) · September 25, 2025

**Authors** — Emily Ma, Yaya Lan, Chris Yang, Yahya Masri, Joseph Rodgers, Elizabeth Sienkiewicz and Chaowei Yang.

Emily Ma and colleagues described a framework for a 600-machine data center. Prometheus collected measurements and evaluated alert rules. PostgreSQL held logs for later analysis. The team modeled equipment in Autodesk Fusion and Onshape and used NVIDIA Omniverse to explore the data center in 3D.

A central question carried into the next project. Given an alert for one machine, how does the twin know which object to highlight? The [asset mapping](scene.md) connects those two identities. The 600 machines describe the broader facility. The December audit counted 176 configured monitoring targets.

## Emily Ma · Scheduling under changing demand
[Applying a Time-Varying Markov Decision Process to Deep Reinforcement Learning–Based Resource Allocation in Cloud Computing](https://journals.gmu.edu/jssr/article/view/5618) · September 24, 2026

**Authors** — Emily Ma, Yahya Masri and Chaowei Yang.

A scheduling policy that works overnight can struggle at peak demand. Emily Ma and colleagues trained a reinforcement learning scheduler on MIT Supercloud logs. Their model allowed the probabilities of moving between workload states to change over time.

The study reported mean CPU utilization of **71.34% overall** and **90.95% during peak demand**. These figures describe utilization in that experiment. They do not measure a percentage improvement or the performance of a scheduler deployed at GMU.

This work suggests a future test for CIDT. Replay a workload under two scheduling policies and compare resource use and job wait times. First establish whether the observed workload history is complete enough for that comparison.

## Victor Cao · Connecting a question to a rack
[An LLM-Driven Digital Twin for Data Center Monitoring](https://journals.gmu.edu/jssr/article/view/5620) · September 24, 2026

**Authors** — Victor Cao, Yahya Masri and Chaowei Yang.

Cao and colleagues checked virtual objects against physical equipment and recorded the corresponding scene geometry. They exposed 19 tools through the Model Context Protocol so a model could query PostgreSQL, request forecasts and make reversible changes in Omniverse.

An operator could ask which node had a disk problem, inspect its readings and focus the scene on the corresponding machine. The published evaluation reported a median response time of 39.1 seconds.

### 2026 ASSIP poster
**Victor Cao, Yahya Masri and Chaowei Yang** · George Mason University · Aspiring Scientists Summer Internship Program, 2026

The team asked four local models to complete the same 20 operator tasks. Each model had to choose a tool, interpret its output and answer the operator. Two tasks exposed a gap between retrieving the right values and drawing the right conclusion.

### Operator benchmark
| Model | Passed | Average time | Tool calls |
| --- | ---: | ---: | ---: |
| Gemma 4 12B | 17/20 | 50 s | 26 |
| Devstral Small 2 | 17/20 | 106 s | 33 |
| gpt-oss-20b | 16/20 | 26 s | 26 |
| Qwen3.5 9B | 15/20 | 81 s | 28 |

The models passed **65 of 80 attempts (81.25%)** across 20 distinct tasks. Gemma and Devstral tied for the most passes. The fastest model averaged 26 seconds and passed one fewer task. The [journal abstract](https://journals.gmu.edu/jssr/article/view/5620) reports a pooled median, while the table shows per-model averages.

### What all four models missed
The team verified 50 of 50 database checks. Two operator tasks still failed across all four models.

- **T06, counting critical alerts.** The models miscounted entries in a JSON response. A tool can return the count alongside the records and specify whether it counts alerts or distinct machines.
- **T14, identifying unreachable nodes.** The models treated a critical alert as evidence that a node was down. A machine can have very little disk space and still respond. Return the affected node IDs and scrape state separately from alert severity.

For the [proposed awareness study](study.md), this gives us a concrete test. Present a reachable node with a critical disk alert alongside an unreachable node. Check whether the database, scene and assistant preserve that distinction.

### When a forecast helped
The poster compares seven-day forecasts made from 14 days of history with a baseline that holds the last value constant. In the strongest fit group, R² ≥ 0.8, the disk forecast had a mean absolute error of 0.022 percentage points versus 0.041 for the baseline. In the middle group the corresponding errors were 0.024 and 0.023. The high-fit result applies to that subset of disk forecasts.

### Original poster
The poster reports the benchmark above; its hardware and software panel is unfinished.

![ASSIP 2026 poster with the operator benchmark, forecast comparison and Omniverse rack views](assets/cao-assip-2026.png)

## What we propose to measure next
The log benchmark tests message interpretation. The framework connects data and geometry. The scheduling study explores decisions under changing demand. The operator benchmark tests whether an assistant can use the twin. Our [proposed awareness study](study.md) asks a question these efforts share. When an operator looks at a machine, how current and accurate is the evidence behind its displayed state?
