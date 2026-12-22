# Reel "O que é PPF" · HOPE Autodetail

Vídeo final: `../out/ppf/final.mp4` (1080x1920, 20 s, com som). Capa: `../out/ppf/poster_9x16.png`.
Nada aqui publica no Instagram nem ativa anúncio.

## Antes de publicar
- **Logo:** a marca original não está no repositório, então o nome HOPE AUTODETAIL aparece em texto. Para usar a marca, salve o PNG transparente em `assets/logo.png`, ponha `"logo": "assets/logo.png"` no `film.json` e renderize de novo.
- **Crédito do modelo 3D:** a licença do carro pede crédito. Inclua a linha abaixo na legenda.
- **Não aparece no vídeo, porque ainda falta confirmação da HOPE:** [[CONFIRMAR marca e linha da película]], [[CONFIRMAR garantia]], [[CONFIRMAR prazo de instalação]], [[CONFIRMAR peças de cada cobertura]].

## Legenda sugerida
> PPF em uma frase: é uma película transparente aplicada sobre a pintura do carro, para que o desgaste do dia a dia chegue primeiro a ela.
>
> Ajuda a reduzir pequenos danos. Não elimina todos.
>
> Quer entender para o seu carro? Mande modelo e ano no nosso Direct.
>
> Imagem ilustrativa em 3D, camadas fora de escala. Modelo 3D: Car Concept, Darmstadt Graphics Group GmbH, CC BY 4.0, modificado.

## Créditos
- Carro: [Car Concept](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept), © Darmstadt Graphics Group GmbH, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Modificado: cor, materiais, sem logotipos, placa e interior. É um carro conceito, sem marca de montadora.
- Fonte: Inter Tight, SIL Open Font License (`fonts/LICENSE-InterTight.txt`).
- Trilha e efeitos: sintetizados em código para este vídeo.

## Refazer
`<skill>` é a pasta da skill motion-reel. Rode de `motion/reel`.
1. `npm ci`; baixe `CarConcept.glb` em `ppf/blender/model/` ([arquivo](https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/CarConcept/glTF-Binary/CarConcept.glb)); `uv venv --python 3.13 v && uv pip install --python v/bin/python bpy==5.3.1`
2. Para cada cena A a F: `v/bin/python ppf/blender/shots.py A --res 720x1280 --spp 8 --out plates` (uma cena por vez; cerca de 90 min no total em 4 núcleos)
3. `python3 ppf/blender/prep.py plates ppf/plates` (precisa de ffmpeg)
4. `MOTION_REEL_SKILL=<skill> uv run ppf/audio/score.py`
5. `node <skill>/scripts/render.mjs --film ppf --format 9x16 --fps 30 --hits`, depois `--video-only`, `sfx.mjs ppf` e `mix.mjs ppf`
6. Para um arquivo mais leve, sem perda visível: `ffmpeg -i out/ppf/final.mp4 -c:v libx264 -crf 19 -pix_fmt yuv420p -c:a copy -movflags +faststart leve.mp4`
