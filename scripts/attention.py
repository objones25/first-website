"""Writes public/data/llm.json: which earlier words each language model looked at to write its answer.

Run from the llm-from-scratch-v2 folder with that project's own Python, because it runs both models:

    PYTHONPATH=src .venv/bin/python ~/Website/scripts/attention.py FIRST_MODEL_CHECKPOINT.pt

For every written token, each attention head gives one pair: the earlier token it looked at most, and how strongly
(0 to 1). A head often rests on the very first token whatever the text, so that one is left out.
"""

import argparse
import dataclasses
import json
import math
from pathlib import Path

import torch
from packedlm.config import ModelConfig
from packedlm.convert import convert_old_state, load_weights
from packedlm.model import Transformer, apply_rope, rope_tables
from tokenizers import Tokenizer

OUT = Path(__file__).resolve().parent.parent / "public/data/llm.json"
WEIGHTS = Path(".health_report/weights")
HEADS = 20
QUESTION = "What is the opposite of down?"
OPENING, CLOSING = "<|user|>\n", "\n<|assistant|>\n"


def first_model(checkpoint):
    saved = json.loads((WEIGHTS / "sft/config.json").read_text())
    config = ModelConfig(**{f.name: saved[f.name] for f in dataclasses.fields(ModelConfig) if f.name in saved})
    model = Transformer(config)
    state = torch.load(checkpoint, map_location="cpu", weights_only=True, mmap=True)["model_state"]
    model.load_state_dict(convert_old_state(state, config))
    return model


def run(model, ids):
    """Every layer's attention weights as [head, to, from], and the token the model would write after each one."""
    count = len(ids)
    x = model.token_emb(torch.tensor([ids]))
    future = torch.ones(count, count).triu(1).bool()
    layers = []
    for block in model.blocks:
        attn, h = block.attn, block.ln1(x)
        dim = attn.q_proj.out_features // HEADS
        q = attn.q_proj(h).view(1, count, HEADS, dim).transpose(1, 2)
        k = attn.k_proj(h).view(1, count, -1, dim).transpose(1, 2)
        cos, sin = rope_tables(0, count, dim, attn.rope_theta, h.device)
        q, k = apply_rope(q, cos, sin), apply_rope(k, cos, sin)
        k = k.repeat_interleave(HEADS // k.shape[1], 1)
        layers.append((q @ k.transpose(-1, -2) / math.sqrt(dim)).masked_fill(future, -torch.inf).softmax(-1)[0])
        x = block(x, 0, None)
    return layers, model.logits(model.ln_f(x))[0].argmax(-1).tolist()


def answer(model, tokenizer, recorded):
    """The first sentence of the recorded answer, with what each head looked at to write each token of it."""
    asked = tokenizer.encode(OPENING + QUESTION + CLOSING).ids
    said = tokenizer.encode(recorded).ids
    stop = next(i for i, token in enumerate(said) if tokenizer.decode([token]) == ".") + 1
    said, cut = said[:stop], len(recorded.strip()) > len(tokenizer.decode(said[:stop]).strip())
    layers, written = run(model, asked + said)
    if written[len(asked) - 1:-1] != said:
        raise ValueError(f"the model no longer writes its recorded answer: {tokenizer.decode(said)!r}")
    steps = []
    for to in range(len(asked) - 1, len(asked) + len(said) - 1):
        strongest = [layer[:, to, 1:to + 1].max(-1) for layer in layers]
        steps.append([[[at + 1, round(weight, 2)] for weight, at in zip(s.values.tolist(), s.indices.tolist())]
                      for s in strongest])
    opening = len(tokenizer.encode(OPENING).ids)
    return {"tokens": [tokenizer.decode([i]) for i in asked + said] + ([" …"] if cut else []),
            "question": [opening, opening + len(tokenizer.encode(QUESTION).ids)], "prompt": len(asked), "steps": steps}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("first", type=Path, help="the first model's DPO checkpoint, step_176.pt")
    args = parser.parse_args()
    tokenizer = Tokenizer.from_file("artifacts/tokenizer.json").compile()
    out = Path(".health_report/out")
    index = next(r["i"] for r in json.loads((out / "behaviour_prompts.json").read_text())["rows"] if r["prompt"] == QUESTION)
    recorded = {r["model"]: "".join(r["t"]) for r in json.loads((out / "behaviour_tokens.json").read_text())["rows"] if r["i"] == index}
    with torch.no_grad():
        data = {"first": answer(first_model(args.first).eval(), tokenizer, recorded["old"]),
                "second": answer(load_weights(WEIGHTS / "sft").eval(), tokenizer, recorded["sft"])}
    OUT.write_text(json.dumps(data, separators=(",", ":"), ensure_ascii=False))
    print(f"{OUT.name}: {OUT.stat().st_size / 1024:.0f} KB")
