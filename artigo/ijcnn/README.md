# Submissão ao IJCNN 2027: experimentos adicionais

Este README resume os experimentos feitos depois da primeira versão do artigo
([`submissao_ijcnn.tex`](submissao_ijcnn.tex)) para responder a perguntas que um revisor
provavelmente faria. Para cada experimento: a pergunta, como foi testada, o que saiu e onde
entrou no artigo.

Convenções, as mesmas do artigo:

- **R²**: R² LOTO (*leave-one-technique-out*) do flip médio por condição. Cada técnica é prevista
  por um modelo ajustado nas outras 13, como na Tabela II.
- **SRI**: o *Spectral Risk Index* do artigo, chamado de IRE nos scripts e CSVs.
- **Dano**: queda de acurácia em pontos percentuais (p.p.), na média das condições.

## Resumo

1. **Treino moderno reduz o dano, mas não o elimina.** Com aumento de dados moderno ou
   pré-treino CLIP/DINOv2, a queda média cai de 7,3 para 4,4–6,5 p.p. na ResNet-50 e de 4,5 para
   2,9–3,3 p.p. na ViT-B. O mecanismo é o mesmo:
   - o SRI recalibrado continua prevendo técnicas não vistas (R² 0,77–0,86);
   - a perda de coerência continua sendo a maior parte do risco (79–85%).
2. **Os pesos do SRI não passam de uma rede para outra treinada de outro jeito.** A ordem das
   condições se mantém (Spearman 0,83–0,94), mas a escala não: cada rede precisa da sua
   varredura.
3. **O DISTS empata com o SRI** em 224 px (R² 0,83 contra 0,84, média de 7 redes):
   - o DISTS é melhor nas duas redes originais do artigo;
   - o SRI é melhor nas cinco com treino moderno;
   - LPIPS, SSIM, VIF e MS-SSIM ficam bem atrás.
4. **A coerência espectral não é só fase.** Só o fator de fase perde de 0,07 a 0,10 de R². A
   forma da amplitude dentro da banda carrega a maior parte do sinal.
5. **As fronteiras das bandas quase não importam.** Usar de 2 a 6 bandas em vez de 3 muda o R²
   médio em no máximo 0,02.

## Rodadas usadas

Todas usam as 14 técnicas e as 106 condições do artigo, com semente 0.

| Rodada | Imagens | Resolução | Redes | Resultados |
|---|---|---|---|---|
| GPU | 2000 do Imagenette (as mesmas da `pub_imagenette_s0`) | 224 px | as 7 da tabela abaixo | [`ijcnn_treino/*_completo.csv`](../../docs/resultados/ijcnn_treino/); em [`icip/`](../../docs/resultados/icip/), os arquivos sem sufixo (`metricas.csv`, `fase_amplitude.csv`, `bandas.csv`, `perfis.csv`) |
| Local, CIFAR-10 | 1000 de teste | 32 px | as 5 CNNs do artigo | [`icip/*_local_cifar10.csv`](../../docs/resultados/icip/) |
| Local, Imagenette | 300 | 224 px | ResNet-50 V1 e V2, EfficientNet-B0 | [`icip/*_local_imagenette.csv`](../../docs/resultados/icip/) |

As 7 redes da rodada em GPU têm duas arquiteturas fixas. Em cada uma, só muda o treino:

| Nome no código | Pesos | Treino |
|---|---|---|
| `resnet50` | torchvision `IMAGENET1K_V1` | receita simples (rede do artigo) |
| `resnet50_ra` | timm `resnet50.ra_in1k` | RandAugment |
| `resnet50_augmix` | timm `resnet50.ram_in1k` | AugMix + RandAugment |
| `resnet50_v2` | torchvision `IMAGENET1K_V2` | receita V2 do torchvision (aumento de dados moderno, treino longo) |
| `vit_b_16` | torchvision `IMAGENET1K_V1` | supervisionado no ImageNet-1k (rede do artigo) |
| `vit_b_16_clip` | timm `vit_base_patch16_clip_224.openai_ft_in1k` | pré-treino CLIP (imagem e texto) + *fine-tuning* no ImageNet-1k |
| `vit_b_14_dinov2` | torch.hub `facebookresearch/dinov2`, `dinov2_vitb14_lc` | pré-treino auto-supervisionado DINOv2 + cabeça linear |

## 1. Redes com treino moderno

**Pergunta.** Os pesos `IMAGENET1K_V1` do torchvision usam receitas antigas. As conclusões valem
para redes treinadas com aumento de dados moderno ou pré-treinadas em outros dados?

**Como.** Mesmas 2000 imagens e 106 condições para as 7 redes. O dano tem IC de 95% por
*bootstrap* pareado nas imagens (2000 reamostragens). A diferença é pareada contra a rede
original do mesmo grupo. A acurácia é a top-1 nas 1000 classes.

**Dano médio nas 14 técnicas**

| Rede | Acurácia original | Dano (p.p.) [IC 95%] | Diferença para a original [IC 95%] |
|---|---|---|---|
| ResNet-50 V1 | 84,5% | 7,3 [6,6; 8,1] | — |
| ResNet-50 RandAugment | 86,7% | 6,5 [5,8; 7,1] | −0,8 [−1,8; 0,0] |
| ResNet-50 AugMix | 84,8% | 5,8 [5,2; 6,4] | −1,5 [−2,4; −0,7] |
| ResNet-50 V2 | 85,7% | 4,4 [3,7; 5,1] | −2,9 [−3,8; −2,1] |
| ViT-B/16 | 91,1% | 4,5 [4,0; 5,1] | — |
| ViT-B/16 CLIP | 91,0% | 3,3 [2,8; 3,9] | −1,2 [−1,8; −0,6] |
| ViT-B/14 DINOv2 | 90,2% | 2,9 [2,4; 3,5] | −1,6 [−2,3; −0,9] |

**Por família de técnica**

| Rede | Suavização (p.p.) | JPEG (p.p.) | Flips no aguçamento |
|---|---|---|---|
| ResNet-50 V1 | 10,9 | 4,5 | 9,2% |
| ResNet-50 RandAugment | 9,9 | 3,9 | 5,0% |
| ResNet-50 AugMix | 8,4 | 3,9 | 3,9% |
| ResNet-50 V2 | 5,9 | 3,3 | 5,3% |
| ViT-B/16 | 6,4 | 2,8 | 3,9% |
| ViT-B/16 CLIP | 4,4 | 3,2 | 2,1% |
| ViT-B/14 DINOv2 | 3,5 | 1,8 | 3,3% |

**SRI recalibrado em cada rede**

| Rede | R² SRI | R² LPIPS | R² SSIM | Coerência no risco | Energia média/alta no risco |
|---|---|---|---|---|---|
| ResNet-50 V1 | 0,90 | 0,81 | 0,68 | 74% | 22% |
| ResNet-50 RandAugment | 0,84 | 0,70 | 0,53 | 85% | 9% |
| ResNet-50 AugMix | 0,86 | 0,71 | 0,50 | 83% | 8% |
| ResNet-50 V2 | 0,86 | 0,63 | 0,53 | 79% | 13% |
| ViT-B/16 | 0,83 | 0,78 | 0,59 | 75% | 21% |
| ViT-B/16 CLIP | 0,77 | 0,60 | 0,40 | 80% | 5% |
| ViT-B/14 DINOv2 | 0,81 | 0,54 | 0,64 | 79% | 15% |

**Transferência dos pesos.** Os pesos vêm da ResNet-50 V1 e da ViT-B/16, ajustados sem a técnica
prevista, e são aplicados às redes com treino moderno. A escala é medida só no gaussiano da
rede-alvo, e o R² é calculado fora do gaussiano. É o mesmo protocolo da Seção IV-E.

| Rede | R² sem escala | R² com escala | Spearman |
|---|---|---|---|
| ResNet-50 RandAugment | 0,78 | 0,62 | 0,93 |
| ResNet-50 AugMix | 0,79 | 0,54 | 0,93 |
| ResNet-50 V2 | 0,81 | 0,81 | 0,93 |
| ViT-B/16 CLIP | −0,18 | 0,06 | 0,83 |
| ViT-B/14 DINOv2 | −0,26 | 0,52 | 0,94 |

**O que isso mostra**

- **O treino moderno ajuda, mas nenhuma rede fica imune.** A V2 tem 40% menos dano que a V1 e a
  DINOv2, 35% menos que a ViT-B/16 supervisionada. No RandAugment, a diferença não é
  significativa (o IC toca o zero).
- **O mecanismo é o mesmo.** O SRI recalibrado continua prevendo técnicas não vistas e continua
  à frente do LPIPS e do SSIM em todas as redes. A perda de coerência continua sendo a maior
  parte do risco.
- **A sensibilidade da ResNet-50 a detalhe fino é em parte aprendida.** A parte da energia
  média/alta no risco cai de 22% para 8–13%, e os flips no aguçamento caem de 9,2% para 3,9–5,3%.
  O dano na suavização, porém, continua alto (5,9–9,9 p.p.).
- **Os pesos não se transferem entre treinos diferentes.** Recalibrar só a escala (o que basta
  entre as redes do artigo) não resolve: a ordem das condições se mantém, mas o R² com escala vai
  de 0,06 a 0,81. Uma rede treinada de outro jeito precisa da sua própria varredura.

**No artigo**
- Seção IV-D: parágrafo *"Modern training: less damage, same mechanism"*.
- Seção IV-E: última frase do *"Across models"*.
- Limitações (b) e (c).
- Quatro referências novas: RandAugment, AugMix, CLIP e DINOv2.

## 2. SRI contra outras métricas de qualidade

**Pergunta.** O SRI supera o LPIPS e o SSIM em 224 px. Ele também supera métricas de qualidade
mais fortes, como DISTS, VIF e MS-SSIM?

**Como.** É o protocolo da Tabela II:
- cada métrica entra pela média por condição;
- o ajuste é feito por *ridge* e pela mesma ligação do SRI, em LOTO, e vale a melhor das duas;
- DISTS, VIF e MS-SSIM vêm do `piq`;
- o VIF não foi medido em 32 px.

**R² médio das redes**

| Preditor | CIFAR-10, 32 px (1000 imagens, 5 CNNs) | Imagenette, 224 px (300 imagens, 3 redes) | Imagenette, 224 px (2000 imagens, 7 redes) |
|---|---|---|---|
| Distância entre *features* da própria rede\* | 0,99 | 0,96 | 0,97 |
| **SRI** | 0,86 | **0,87** | **0,84** |
| DISTS | 0,84 | 0,86 | 0,83 |
| LPIPS | **0,90** | 0,72 | 0,68 |
| Energia por banda (Yin et al.) | 0,47 | 0,53 | 0,58 |
| SSIM | 0,58 | 0,56 | 0,55 |
| VIF | — | 0,57 | 0,53 |
| Parâmetro nominal | 0,23 | 0,42 | 0,43 |
| MS-SSIM | 0,48 | 0,24 | 0,23 |
| PSNR | 0,08 | 0,13 | 0,13 |

\* Exige rodar a rede: é o teto, não um concorrente.

**Por rede, em 224 px (2000 imagens)**

| Rede | SRI | DISTS | LPIPS | SSIM | VIF | MS-SSIM |
|---|---|---|---|---|---|---|
| ResNet-50 V1 | 0,90 | **0,93** | 0,81 | 0,68 | 0,65 | 0,32 |
| ResNet-50 RandAugment | **0,85** | 0,83 | 0,70 | 0,53 | 0,48 | 0,20 |
| ResNet-50 AugMix | **0,87** | 0,83 | 0,71 | 0,50 | 0,46 | 0,15 |
| ResNet-50 V2 | **0,86** | 0,81 | 0,63 | 0,53 | 0,51 | 0,20 |
| ViT-B/16 | 0,83 | **0,91** | 0,78 | 0,59 | 0,59 | 0,19 |
| ViT-B/16 CLIP | **0,77** | 0,74 | 0,60 | 0,40 | 0,40 | 0,13 |
| ViT-B/14 DINOv2 | **0,81** | 0,76 | 0,54 | 0,64 | 0,60 | 0,39 |

O R² do SRI aqui difere em até 0,01 do da seção 1, porque cada script sorteia sua própria
amostra de 150 mil linhas para o ajuste.

**O que isso mostra**

- **Em 224 px, o DISTS empata com o SRI na média.** O DISTS é melhor justamente nas duas redes
  originais do artigo (0,93 contra 0,90 e 0,91 contra 0,83) e pior nas cinco com treino moderno.
  A frase "o SRI é o melhor preditor em 224 px" virou "o SRI supera o SSIM e o LPIPS e empata com
  o DISTS".
- **O que continua sendo só do SRI:**
  - não usa rede profunda (só a FFT do par de imagens);
  - os pesos formam um perfil interpretável de cada rede;
  - com a margem conformal, dá uma dose segura.
- **VIF e MS-SSIM ficam abaixo do SSIM.** O MS-SSIM é o pior depois do PSNR em 224 px.
- **Falta medir o DISTS no ImageNet-val.** Isso não foi feito, e como o DISTS ganhou justamente
  nas redes V1, pode superar o SRI na coluna ImageNet-val da Tabela II. Vale medir antes da versão
  final: o `scripts/icip_medidas_extras.py` já calcula o DISTS para qualquer rodada.

**No artigo**
- Resumo: "and matching DISTS".
- Trabalhos relacionados: o DISTS entrou entre as métricas concorrentes.
- Seção IV-C: parágrafo depois da Tabela II.
- Referência nova: Ding et al., IEEE TPAMI, 2022.

## 3. Fase ou amplitude?

**Pergunta.** A coerência espectral ρ_B mede só a fase?

**Como.** A coerência se decompõe exatamente em ρ_B = ρ^φ_B · ρ^A_B, com:
- ρ^A_B = Σ|F_x||F_y| / √(E_B(x) E_B(y)), a semelhança entre as formas da amplitude na banda,
  que vale 1 se |F_y| ∝ |F_x|;
- ρ^φ_B = Re⟨F_x, F_y⟩_B / Σ|F_x||F_y|, a média de cos Δφ ponderada por |F_x||F_y|.

Testamos o SRI com cada fator no lugar de ρ_B.

| Variante do SRI | CIFAR-10, 32 px | Imagenette, 224 px (300) | Imagenette, 224 px (2000, 7 redes) |
|---|---|---|---|
| Sem coerência | 0,39 | 0,50 | 0,50 |
| Só fase, 1 − ρ^φ | 0,79 | 0,76 | 0,77 |
| Só amplitude, 1 − ρ^A | **0,93** | 0,86 | 0,81 |
| Fase e amplitude como termos separados | 0,89 | 0,83 | 0,79 |
| **1 − ρ_B (artigo)** | 0,86 | **0,87** | **0,84** |

**O que isso mostra**

- **Na média, a fase sozinha é a pior das versões com coerência,** de 0,07 a 0,10 abaixo de
  1 − ρ_B. Por isso o artigo fala em perda de *estrutura*, não de fase.
- **A forma da amplitude carrega a maior parte do sinal.** Em 32 px, ela sozinha supera o próprio
  ρ_B (0,93 contra 0,86), o que pode melhorar o SRI em baixa resolução. Em 224 px, ρ_B continua
  melhor.
- **Separar os dois fatores em termos próprios não é a melhor opção em nenhuma rodada.** Em
  32 px fica abaixo da amplitude sozinha, e em 224 px fica abaixo de 1 − ρ_B.
- **O DINOv2 é a exceção.** Nele, a fase vale mais que a amplitude (0,89 contra 0,68). Nas
  outras 14 redes das três rodadas, a amplitude vale mais, como Chen et al. (2021) observaram em
  CNNs.

**No artigo**
- A definição de ρ_B na Seção III-B já dizia que ela cai com fase *ou* com reponderação dentro da
  banda.
- Na Seção IV-C, entraram os números no parágrafo *"Spectral coherence is what makes the
  prediction work"*.
- A frase da contribuição 2 na introdução foi corrigida.

## 4. Fronteiras das bandas

**Pergunta.** As três bandas da coerência (0–0,10, 0,10–0,25 e 0,25–0,707 ciclo/pixel) foram
escolhidas a dedo?

| Esquema | Cortes (ciclo/pixel) | CIFAR-10 | Imagenette (300) | Imagenette (2000) |
|---|---|---|---|---|
| 2 bandas | 0,15 | 0,867 | 0,858 | 0,854 |
| **3 bandas (artigo)** | 0,10 / 0,25 | 0,855 | 0,868 | 0,840 |
| 3 bandas, cortes mais baixos | 0,05 / 0,20 | 0,861 | 0,848 | 0,834 |
| 3 bandas, cortes mais altos | 0,15 / 0,35 | 0,863 | 0,877 | 0,851 |
| 4 bandas | 0,05 / 0,15 / 0,30 | 0,852 | 0,870 | 0,845 |
| 6 bandas | 0,03 / 0,06 / 0,10 / 0,18 / 0,30 | 0,845 | 0,847 | 0,834 |

**O que isso mostra.** Nenhum esquema muda o R² médio em mais de 0,02 em relação às 3 bandas do
artigo. A escolha das bandas não sustenta o resultado. Isso entrou na Seção IV-C, numa frase no
fim do parágrafo da coerência.

## O que mudou no texto

As mudanças mantêm o artigo em 6 páginas, agora com 46 referências:

- **Fase:** a coerência passou a ser descrita como estrutura (que inclui a forma da amplitude),
  não só fase.
- **Treino moderno:** um parágrafo novo na Seção IV-D, uma frase na IV-E e ajustes nas limitações
  (b) e (c).
- **Métricas:** o DISTS entrou no resumo, nos trabalhos relacionados e na Seção IV-C.
- **Fase × amplitude e bandas:** os números entraram na Seção IV-C.
- **Ajustes de espaço:**
  - na contribuição 4, saiu "on Imagenette";
  - no BRISQUE, saiu "perceptual";
  - em *"Where the SRI fails"*, ficou "Over 20 techniques" e "≈30%";
  - saiu a frase sobre permutabilidade no fim da Seção III-E, que a Seção IV-E já cobre.
- **Referências:** a lista agora segue a ordem da primeira citação, como o IEEE pede. A do Claude
  fica no fim, porque é citada na nota do título.

## Como reproduzir

Use o ambiente do [README principal](../../README.md). A rodada em GPU usa
[`configs/ijcnn_treino.yaml`](../../configs/ijcnn_treino.yaml):

```bash
RUN=ijcnn_treino_completo; CFG=configs/ijcnn_treino.yaml
# 1. varredura: 2000 imagens × 106 condições × 7 redes
#    (dá para dividir em fatias com --set shard=k/n e juntar com pdi merge-shards)
pdi main --config $CFG --set run_name=$RUN --set device=cuda
# 2. seção 1: dano, SRI por rede e transferência
python scripts/ijcnn_treino_moderno.py --ref $RUN --runs $RUN --tag completo
python scripts/ijcnn_treino_moderno.py --ref $RUN --runs $RUN --tag completo --transfer
# 3. seções 2 a 4: DISTS, VIF, MS-SSIM e coerência por fase, amplitude e esquema de bandas
python scripts/icip_medidas_extras.py --config $CFG --set run_name=$RUN --device cuda --jobs 10
python scripts/icip_analise.py --runs $RUN --tag ""
```

As rodadas locais usam `configs/icip_local_cifar10.yaml` e `configs/icip_local_imagenette.yaml`,
com `pdi main`, `icip_medidas_extras.py` e
`icip_analise.py --runs icip_local_<base> --tag local_<base>`. Em CPU, a rodada local do
Imagenette precisa ser dividida em fatias (`--set shard=k/6`) para não estourar a memória.
