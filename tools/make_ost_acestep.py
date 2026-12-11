"""
make_ost_acestep.py  --  generate an OST track with ACE-Step 1.5

Makes an ORIGINAL, mildly dramatic instrumental for a kids' science game.
Style idea: a 90s anime "giant robot alert" march (driving 4/4, punchy brass,
snare, tense minor key) but softened for children: lighter drums, playful
pizzicato and glockenspiel, and a hopeful, bright lift.

Needs a local ACE-Step 1.5 install (https://github.com/ace-step/ACE-Step-1.5)
with its venv. Run with that venv's Python:

    <ACE-Step-1.5>/venv_xpu/Scripts/python.exe tools/make_ost_acestep.py \
        --acestep <path to ACE-Step-1.5> --out lumina/assets/audio --seeds 7 42

The model weights download into <ACE-Step-1.5>/checkpoints on first run.
"""

import argparse
import os
import sys
import time

CAPTION = (
    "Kid-friendly instrumental video game soundtrack, 90s anime orchestral "
    "action march, mildly dramatic but playful and adventurous. Driving 4/4 "
    "march rhythm, punchy brass fanfare stabs, bouncy electric bass line, "
    "light snare drum rolls, soft timpani, staccato strings, pizzicato, "
    "bright glockenspiel and bells, warm synth pad. Tense minor-key verse "
    "that lifts into a hopeful, heroic major-key chorus. Energetic and "
    "curious, science adventure, not scary, not aggressive, no vocals."
)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--acestep", required=True, help="path to ACE-Step-1.5 repo")
    ap.add_argument("--out", required=True, help="folder to save audio into")
    ap.add_argument("--seeds", type=int, nargs="+", default=[7])
    ap.add_argument("--duration", type=float, default=90)
    ap.add_argument("--device", default="auto")
    args = ap.parse_args()

    root = os.path.abspath(args.acestep)
    sys.path.insert(0, root)
    os.makedirs(args.out, exist_ok=True)

    from acestep.handler import AceStepHandler
    from acestep.inference import GenerationConfig, GenerationParams, generate_music

    dit = AceStepHandler()
    status, ok = dit.initialize_service(
        project_root=root,
        config_path="acestep-v15-turbo",
        device=args.device,
        offload_to_cpu=True,
    )
    print(status)
    if not ok:
        sys.exit(1)

    for seed in args.seeds:
        params = GenerationParams(
            task_type="text2music",
            caption=CAPTION,
            lyrics="[Instrumental]",
            instrumental=True,
            bpm=126,
            keyscale="D minor",
            timesignature="4",
            duration=args.duration,
            inference_steps=8,
            shift=3.0,
            seed=seed,
            thinking=False,
            use_cot_metas=False,
            use_cot_caption=False,
            use_cot_language=False,
        )
        config = GenerationConfig(
            batch_size=1, use_random_seed=False, seeds=[seed], audio_format="wav"
        )
        t = time.time()
        result = generate_music(dit, None, params, config, save_dir=args.out)
        if not result.success:
            print(f"seed {seed}: FAILED: {result.error}")
            continue
        for audio in result.audios:
            src = audio["path"]
            dst = os.path.join(args.out, f"ost_science_march_seed{seed}.wav")
            os.replace(src, dst)
            print(f"seed {seed}: {dst}  ({time.time() - t:.0f}s)")


if __name__ == "__main__":
    main()
