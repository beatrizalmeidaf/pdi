# Roteiro de fala — Quando melhorar piora

Apresentação final de Processamento Digital de Imagens: revisão sistemática, aplicação e artigo.

**Duração planejada:** 31:25 de fala (sem contar as perguntas).

| Parte | Quem | Slides | Tempo | Palavras |
|---|---|---|---|---|
| Abertura e revisão sistemática | Júlio | 1–13 | 10:10 | 1069 |
| Aplicação e a fórmula do artigo | Beatriz | 14–27 | 10:25 | 1336 |
| Resultados e conclusão | Kamilla | 28–43 | 10:50 | 1244 |

**Dicas.** O texto foi escrito para cerca de 120–125 palavras por minuto, com pausas. Nos slides de "Desmistificando" e nas demonstrações, aponte para a imagem enquanto fala. Cada pessoa termina chamando a próxima pelo nome. Se o tempo apertar, estes slides podem ser resumidos em uma frase: 8 (Qualidade: forte em números, fraca em espectro); 33 (Resultado 4: bonito para nós × bom para a rede); 35 (Resultado 6: quem aguenta mais); 39 (Resultado: técnicas novas e outras redes).

## Júlio

### Slide 1 — Capa  ·  0:30 (começa aos 0:00)

Boa tarde, pessoal. Meu nome é Júlio, e comigo estão Beatriz e Kamilla. O nosso trabalho parte de uma pergunta que parece simples: quando a gente 'melhora' uma imagem antes de entregar para uma rede neural, a rede acerta mais? Nos próximos trinta minutos, vamos apresentar as três entregas da disciplina, a revisão sistemática, a aplicação e o artigo, e mostrar por que a resposta, quase sempre, é não.

### Slide 2 — O problema: "melhorar" a imagem antes da rede  ·  0:50 (começa aos 0:30)

Em muitos sistemas de visão computacional, a foto passa por uma etapa de 'melhoria' antes de chegar na rede: tira ruído, deixa mais nítida, aumenta o contraste, comprime para mandar pela internet. Pensem num aplicativo que reconhece plantas, numa câmera de segurança que comprime o vídeo, num sistema médico que realça o contraste do exame antes de classificar. A suposição é que, se a imagem fica melhor para o nosso olho, ela fica melhor para a rede. Parece óbvio, mas quase ninguém testa isso de forma sistemática.

### Slide 3 — Um exemplo vale mais que mil números  ·  1:00 (começa aos 1:20)

Antes da teoria, um exemplo. É a mesma foto com doses crescentes de desfoque, em cima, e de nitidez, embaixo. Embaixo de cada uma está quanto a acurácia mudou, na média de sete redes, nas cinquenta mil imagens do ImageNet. p.p. quer dizer pontos percentuais: menos 5,5 p.p. significa que, a cada cem imagens, umas cinco que a rede acertava passam a errar. Olhem a segunda foto de cima, com sigma 0,5: dá para ver diferença? Quase nada, e ela já custa meio ponto. Com sigma 1, que ainda parece a mesma foto, são 5,5 pontos. E a nitidez forte, que a gente acharia 'melhor', também atrapalha.

### Slide 4 — Três entregas, uma linha de raciocínio  ·  0:40 (começa aos 2:20)

A apresentação segue a ordem em que o trabalho foi feito, e cada entrega tem uma cor. Em azul, a revisão sistemática: o que a literatura já sabia e onde estavam as lacunas, que eu apresento. Em verde, a aplicação: o laboratório que construímos para medir o efeito de cada técnica. Em laranja, o artigo, com a fórmula que propomos para prever o dano. Beatriz apresenta a aplicação e a fórmula, e Kamilla fecha com os resultados de tudo. A revisão gerou as hipóteses, a aplicação as testou e o artigo transformou os resultados numa ferramenta.

### Slide 5 — Revisão sistemática  ·  0:20 (começa aos 3:00)

Começando pela primeira entrega, a revisão sistemática da literatura. Vou mostrar como buscamos, o que encontramos, as respostas às quatro perguntas de pesquisa e as lacunas que deram origem às nossas hipóteses.

### Slide 6 — Protocolo: uma busca com regras fixas  ·  1:00 (começa aos 3:20)

Uma revisão sistemática é uma busca com regras definidas antes, para não escolher só os artigos que confirmam o que a gente acha. Delimitamos o escopo com o PICOC: população, intervenção, comparação, desfecho e contexto. A string de busca tem três blocos ligados por AND: redes neurais, técnicas de pré-processamento e o efeito na classificação ou no espectro. Buscamos em sete bases. Incluímos estudos a partir de 2015, em inglês ou português, que medissem o efeito na acurácia; excluímos duplicatas, trabalhos só de detecção ou segmentação, ataques adversariais e estudos sem números. Pré-prints muito citados entraram como exceção controlada.

### Slide 7 — Seleção: de 76 estudos para 29  ·  0:50 (começa aos 4:20)

Vieram setenta e seis estudos, quase todos do arXiv e do IEEE Xplore: essa área publica muito em pré-prints e em conferências como CVPR e NeurIPS. Depois da triagem e da leitura integral, ficaram vinte e nove estudos, e vinte deles passaram por um formulário estruturado de extração de dados. À direita, o perfil desses vinte: a maioria relata efeito misto, ou seja, a técnica ajuda em algumas condições e atrapalha em outras; cinco relatam só piora e apenas um relata melhora. A maior parte é de 2019 a 2021.

### Slide 8 — Qualidade: forte em números, fraca em espectro  ·  0:40 (começa aos 5:10)

Também avaliamos a qualidade de cada estudo com seis perguntas. Todos reportam números e propõem um mecanismo. Mas só doze fazem análise no domínio da frequência, e só metade disponibiliza código ou dados. Ou seja: muita gente fala que o problema é a alta frequência, mas pouca gente mede isso de fato.

### Slide 9 — Desmistificando: o que é frequência numa imagem  ·  1:10 (começa aos 5:50)

Para entender as respostas da literatura, precisamos de um conceito: frequência. Toda imagem pode ser escrita como uma soma de ondas, como uma música é uma soma de notas graves e agudas. As frequências baixas, os graves, guardam as formas e as manchas grandes. As altas, os agudos, guardam bordas, pelos e texturas. Um jeito prático de sentir isso: se você aperta os olhos olhando a foto, ela fica borrada, mas você ainda reconhece o cachorro; isso são as baixas. O espectro de Fourier, à direita, mostra quanto de cada frequência a imagem tem: o centro são as baixas, as bordas são as altas. Desfocar é tirar os agudos, aguçar é aumentá-los, comprimir é jogar fora os que o olho não nota.

### Slide 10 — QP1: as técnicas pioram a rede?  Sim  ·  0:50 (começa aos 7:00)

Primeira pergunta: as técnicas pioram a rede? Sim, e de forma consistente, mas com magnitudes muito diferentes conforme o protocolo. O desfoque derrubou o top-5 da VGG-16 de 91 para 61%, e para 17% com desfoque forte. Um removedor de ruído aplicado em imagens limpas tirou 18 pontos de uma Inception. Um filtro passa-baixa só no teste levou o CIFAR-10 de 93 para 27%. E repare na última linha: o CLAHE, uma equalização local, aparece como a única técnica que melhorava um pouco. Guardem esse resultado, porque a aplicação vai testá-lo.

### Slide 11 — QP2 e QP3: por que piora, e dá para medir?  ·  0:50 (começa aos 7:50)

Segunda pergunta: por quê? A literatura propõe quatro mecanismos que se complementam: a técnica remove a alta frequência que a rede usa como pista; destrói a textura, e redes treinadas no ImageNet são viciadas em textura; a imagem processada cai numa região que a rede nunca viu, o que se chama mudança de domínio; e um erro pequeno na entrada cresce camada a camada. Terceira pergunta: dá para medir em números? Quase nada. Só um estudo, o de Yin e colegas, relaciona o espectro à queda de forma quantitativa, e ninguém construiu uma curva de dose para as técnicas de melhoria.

### Slide 12 — QP4: quando o pré-processamento ajuda  ·  0:40 (começa aos 8:40)

Quarta pergunta: quando o pré-processamento ajuda? A literatura aponta seis situações. O critério que une todas é: ajuda quando redistribui a informação e atrapalha quando descarta. Por exemplo, quando a imagem está realmente degradada, ou quando a versão filtrada entra como informação extra, e não no lugar da original.

### Slide 13 — Quatro lacunas, sete hipóteses  ·  0:50 (começa aos 9:20)

Em resumo, a revisão mostrou quatro lacunas. Equalização, aguçamento e super-resolução quase não foram testados. A dose é sempre medida pelo botão do algoritmo, e não pelo que acontece com a imagem. Ninguém separa a rede 'estranhar' a imagem da informação ter sido de fato perdida. E a explicação espectral fica só no discurso. Dessas lacunas saíram sete hipóteses, que estão aqui à direita. Para testá-las, construímos a aplicação, que Beatriz vai mostrar agora.

## Beatriz

### Slide 14 — Aplicação  ·  0:20 (começa aos 10:10)

Valeu, Júlio. Meu nome é Beatriz e vou mostrar a segunda entrega, a aplicação: como ela funciona, o tamanho do experimento e como garantimos que as técnicas estavam certas. Depois sigo com a fórmula do artigo, e os resultados ficam com Kamilla, no final.

### Slide 15 — Como a aplicação funciona: cinco experimentos  ·  1:00 (começa aos 10:30)

Este é o fluxo da aplicação. Pegamos uma imagem limpa, aplicamos uma técnica numa certa dose, e medimos duas coisas no par original e processada: o espectro de Fourier e a decisão da rede, que fica congelada, sem re-treino, como no uso real. Isso é organizado em cinco experimentos. O E0 confere as implementações. O E1 é um oráculo: filtros de laboratório que tiram uma única faixa de frequência, para ver qual importa. O E2 é o principal: dose e resposta de cada técnica. O E3 testa se o dano é previsível e calibra a fórmula. E o E4 re-treina a rede para separar estranhamento de informação perdida. Um detalhe importante: as mesmas imagens passam por todas as técnicas e redes, o que se chama desenho pareado.

### Slide 16 — O tamanho do experimento  ·  0:50 (começa aos 11:30)

Em números: catorze técnicas clássicas, das cinco famílias que vimos na disciplina, em cento e seis doses, mais seis técnicas novas, escolhidas depois, só para validar a fórmula. Doze redes já treinadas: dez CNNs e dois transformers, o ViT e o Swin. Três bases: CIFAR-10, com imagens de 32 pixels, Imagenette, com dez classes, e o ImageNet completo. Nas bases menores, repetimos tudo com três sementes. Só no ImageNet foram mais de 37 milhões de classificações, divididas em 80 fatias, rodando umas 8 horas em duas GPUs.

### Slide 17 — Implementado do zero, e conferido  ·  0:45 (começa aos 12:20)

Todas as técnicas foram implementadas do zero, em NumPy, como fizemos nas aulas, e comparadas com OpenCV, PIL e SciPy em todas as doses. A diferença média ficou abaixo de dois níveis de cinza, numa escala de zero a 255. A conferência encontrou problemas reais: o Wiener do SciPy deixava bordas escuras, o bilateral do OpenCV usa outra distância de cor e fica mais fraco, o CLAHE em imagens pequenas ignora qualquer clip abaixo de dois, e uma única imagem quase branca no ImageNet distorcia as médias. Implementar do zero foi o que revelou esses problemas.

### Slide 18 — Tudo reproduzível  ·  0:35 (começa aos 13:05)

Por fim, tudo é reproduzível. Cada etapa é um comando; há 68 testes automáticos, um site com os resultados interativos e um kit pronto para um estudo com pessoas, que ainda não aplicamos. O comando safe-dose calcula a dose segura de uma técnica sem rodar a rede, que é justamente o que o artigo propõe. Com o laboratório montado, vamos à fórmula.

### Slide 19 — Artigo: a fórmula  ·  0:20 (começa aos 13:40)

Seguindo para a terceira entrega, o artigo. Aqui vou mostrar a ideia central e a fórmula que propomos, com calma: como chegamos nela, o que ela significa e uma demonstração numa foto de verdade.

### Slide 20 — A tese do artigo e o que há de novo  ·  0:50 (começa aos 14:00)

A tese do artigo cabe numa frase: a dose de um pré-processamento deve ser medida pelo que ele faz com a imagem, e não pelo botão do algoritmo. Medindo assim, técnicas muito diferentes ficam na mesma régua, o dano vira previsível e a previsão vira uma dose segura. A tabela compara com os trabalhos mais próximos: os estudos de qualidade medem o dano, mas pelo parâmetro; os espectrais explicam a sensibilidade, mas não preveem uma técnica nova nem dão um limite. O artigo está no formato do IEEE, pensado para o SIBGRAPI ou o BRACIS.

### Slide 21 — Por que não o PSNR? Mesmo PSNR, dano diferente  ·  1:00 (começa aos 14:50)

Por que não usar simplesmente o PSNR, a métrica de diferença entre imagens que vimos na disciplina? Olhem estes dois pares, com dados reais do ImageNet. À esquerda, uma equalização leve e um JPEG de qualidade 40 têm praticamente o mesmo PSNR, cerca de 30,6 decibéis. Para o PSNR, estragaram a imagem igualmente. Mas a rede mudou de ideia em quatro por cento das imagens com a equalização e em vinte e dois por cento com o JPEG: mais de cinco vezes. À direita, aguçamento e bilateral, de novo com o mesmo PSNR, e o bilateral faz três vezes mais estrago. Agora olhem a linha do IRE, a nossa fórmula: ela previu sete e vinte e dois por cento no primeiro par, seis e dezoito no segundo. Ela acerta a ordem e quase acerta o valor. A pergunta é: o que ela vê que o PSNR não vê?

### Slide 22 — Desmistificando: amplitude e fase  ·  0:45 (começa aos 15:50)

A resposta passa por um conceito: cada onda de Fourier tem duas informações, a amplitude, que é quanto daquela onda existe, e a fase, que é onde ela está posicionada. Um experimento clássico, de Oppenheim e Lim, de 1981: pegamos a amplitude do cachorro e a fase da igreja. O resultado parece a igreja. O contrário parece o cachorro. Ou seja, a estrutura da imagem mora na fase, e é isso que o PSNR não separa.

### Slide 23 — Como a fórmula foi achada  ·  1:00 (começa aos 16:35)

Como chegamos na fórmula? Por tentativa e erro, mas com uma regra rígida: cada versão era testada prevendo uma técnica que ela nunca tinha visto. Começamos pelo que a literatura sugeria, a energia que a técnica removeu em cada frequência: explicava só 13 por cento. Deixar a resposta não linear ajudou pouco: 23. Olhando onde errava, vimos que a equalização mexe em muita energia e quase não estraga, e o aguçamento acrescenta energia e também não. Faltava a estrutura: quando acrescentamos a perda de fase, o acerto saltou para 85. Depois vimos que o JPEG era previsto seis vezes menor do que era: faltava a cor. Com ela, 87. Também testamos ideias que não funcionaram, que estão à direita, e mantivemos a forma mais simples que funcionou.

### Slide 24 — A fórmula, termo a termo  ·  0:50 (começa aos 17:35)

Esta é a fórmula. O risco é uma soma de três partes. A primeira, em azul, é a energia da perturbação em cada anel de frequência: quanto a técnica mexeu em cada faixa. A segunda, em verde, é o mesmo nos canais de cor. A terceira, em laranja, é a perda de estrutura: um menos a coerência, que vale zero quando a fase continua igual e cresce quando a estrutura deixa de bater. Os pesos w, c e u são aprendidos uma vez para cada rede, e formam o perfil de vulnerabilidade dela: em quais faixas ela é sensível. E o expoente gama, menor que um, faz as primeiras mudanças pesarem mais que as seguintes.

### Slide 25 — De risco para probabilidade  ·  0:40 (começa aos 18:25)

E como o risco vira uma probabilidade? Pela conta 1 menos e elevado a menos o risco. Pensem em andar na chuva: cada gota é uma chance de se molhar, e a chance de continuar seco cai exponencialmente com o número de gotas. Aqui, cada pedacinho de perturbação é uma chance de a rede mudar de ideia. Risco 0,01 dá um por cento; risco 1 dá 63. E por que prever a mudança de ideia e não o erro? Porque uma imagem só passa de certa a errada se a decisão muda. Então, se a chance de mudar for no máximo um por cento, a perda de acerto também será. Isso vira um orçamento.

### Slide 26 — Demonstração 1: o que a fórmula enxerga  ·  0:45 (começa aos 19:05)

Voltando ao par do aguçamento com o bilateral, que têm o mesmo PSNR. Na primeira coluna, o que mudou na foto, ampliado: o aguçamento mexe em muitas bordas. Na segunda, onde mudou no espectro. Na terceira, a perda de estrutura por faixa de frequência. O aguçamento muda muita coisa, mas quase não mexe na estrutura: a perda fica em milésimos. O bilateral apaga a textura fina e a estrutura em média e alta frequência se perde: treze centésimos na faixa alta. É isso que o PSNR não separa e a fórmula separa.

### Slide 27 — Demonstração 2: a fórmula calculada numa foto  ·  0:45 (começa aos 19:50)

Aqui a fórmula foi calculada de verdade, nesta foto do cachorro, com os pesos que ela aprendeu para a ResNet-50. Para cada técnica, a barra mostra o risco e de onde ele vem: estrutura em laranja, energia em azul, cor em verde. Para esta foto, a fórmula prevê seis, quatro, dezoito e vinte por cento de chance de a rede mudar de ideia. Na base inteira, a ResNet-50 mudou de ideia em oito, cinco, vinte e três e vinte e um por cento. A ordem bate, e a escala também. E repare: no JPEG aparece um pedaço verde, da cor, que é exatamente o achado da subamostragem, que Kamilla vai mostrar. Com isso, passo para Kamilla e os resultados.

## Kamilla

### Slide 28 — Resultados  ·  0:15 (começa aos 20:35)

Valeu, Beatriz. Meu nome é Kamilla e vou mostrar os resultados: primeiro os da aplicação, técnica por técnica, e depois os da fórmula do artigo, terminando com as hipóteses da revisão e as conclusões.

### Slide 29 — Desmistificando: dose, limiar e confiança  ·  1:00 (começa aos 20:50)

Para ler os resultados, usamos o vocabulário da farmacologia. Dose é a intensidade da técnica, como o sigma do desfoque. O limiar, que lá se chama benchmark dose, é a dose em que a rede perde um ponto de acerto. No gráfico, a acurácia do ImageNet cai conforme o desfoque aumenta e cruza menos um ponto em sigma 0,55: meio pixel. Para saber se uma diferença é real ou sorte, usamos o teste de McNemar, que compara as mesmas imagens antes e depois, e para dar a margem de erro reamostramos as imagens centenas de vezes, o bootstrap. A vantagem desse vocabulário é comparar técnicas diferentes: em vez de 'o gaussiano piora', dizemos 'o gaussiano começa a piorar em meio pixel'.

### Slide 30 — Resultado 1: toda técnica tem um limiar  ·  0:45 (começa aos 21:50)

Primeiro resultado. Cada gráfico é uma técnica, e cada linha uma base. Acima de zero a técnica ajudaria; abaixo, atrapalha. Em azul, as imagens pequenas: o dano começa cedo e cresce rápido; no gaussiano, despenca até menos oitenta pontos. Nas imagens grandes, as redes aguentam doses maiores, mas todas as técnicas acabam prejudicando, inclusive as que só adicionam detalhe, como o aguçamento, e as que só redistribuem o brilho, como a equalização.

### Slide 31 — Resultado 2: o mapa dos limiares  ·  0:50 (começa aos 22:35)

Este mapa resume os limiares: cada linha é uma técnica, cada coluna uma rede, e o número é a dose em que a rede perde um ponto. O verde indica que existe uma janela: a técnica cumpre o que promete, por exemplo dez por cento mais nitidez, antes de prejudicar a rede. Repare na linha do gaussiano: o limiar fica em torno de meio pixel em praticamente todas as colunas, das redes pequenas às grandes. Em 224 pixels há janela para o aguçamento leve; na mediana, quase nunca, porque o menor filtro possível já custa mais de um ponto.

### Slide 32 — Resultado 3: aguçar parecia ajudar, mas era ilusão  ·  0:50 (começa aos 23:25)

No Imagenette, deixar a imagem levemente mais nítida aumentou o acerto nas sete redes, até 2,7 pontos. Parecia a exceção. Mas o Imagenette tem só dez classes, e a rede escolhe entre mil. Quando olhamos só a escolha entre as dez, as barras verdes, o ganho some: todo ele veio de imagens que a rede chamava de uma classe vizinha fora da prova, como outra raça de cachorro. Pegamos as mesmas dez classes dentro do ImageNet completo, e nenhuma rede ganhou. No ImageNet inteiro, a mesma dose custa até 1,5 ponto. E o CLAHE, exceção apontada pela revisão, só piorou.

### Slide 33 — Resultado 4: bonito para nós × bom para a rede  ·  0:40 (começa aos 24:15)

E a qualidade que nós percebemos? Medimos com o BRISQUE, uma métrica automática de qualidade visual. Cada ponto é uma dose, e o canto de cima à direita seria melhor para as pessoas e para a rede ao mesmo tempo. Em imagens pequenas, a qualidade visual só sobe às custas da rede. Em imagens grandes, o aguçamento leve melhora a qualidade visual quase sem custo: no ImageNet, dezesseis por cento melhor no BRISQUE, perdendo só 0,1 ponto.

### Slide 34 — Resultado 5: qual frequência a rede usa  ·  0:40 (começa aos 24:55)

Com o oráculo, tiramos uma faixa de frequência por vez e medimos o estrago. Nas imagens pequenas, qualquer faixa custa pouco. Nas grandes, quase tudo está nos graves: tirar a faixa mais baixa derruba de 30 a 64 pontos. O ViT, a linha cinza escura, depende quase só dela, e é por isso que ele aguenta melhor o desfoque, que mexe nos agudos.

### Slide 35 — Resultado 6: quem aguenta mais  ·  0:40 (começa aos 25:35)

Comparando as redes pela queda média em todas as doses: no ImageNet, o ViT é o mais robusto, perdendo em média três pontos, seguido da ConvNeXt; a VGG e as ResNets são as que mais sofrem. Interessante que a arquitetura importa mais que o rótulo: a ConvNeXt, que é uma CNN moderna, fica perto do ViT, e o Swin, que é transformer, fica perto das CNNs.

### Slide 36 — Resultado 7: no JPEG, quem muda a decisão é a cor  ·  0:40 (começa aos 26:15)

O JPEG normalmente guarda a cor com metade da resolução, porque o olho quase não nota: é a subamostragem 4:2:0. Ampliado, dá para ver o vermelho do telhado vazando no céu. No gráfico, a linha azul é o JPEG padrão e a laranja guarda a cor inteira, o 4:4:4. Mesmo na qualidade 100, onde ninguém vê diferença, o padrão já custa até 0,6 ponto no ImageNet, e o 4:4:4 praticamente nada. É uma melhoria de graça para quem guarda imagens para uma rede.

### Slide 37 — Resultado 8: re-treinar a rede resolve?  ·  0:45 (começa aos 26:55)

E se re-treinarmos a rede com as imagens processadas? Depende. No aguçamento e no desfoque, sim: a rede só estava estranhando as imagens. No desfoque, só reajustar as estatísticas internas da rede, sem treinar nada, já leva o acerto de 39 para 85 por cento. Já no JPEG forte e na mediana, a informação foi jogada fora: mesmo re-treinando, falta até 13 pontos. Consequência prática: se precisa desfocar ou aguçar, re-treine; se precisa comprimir muito, re-treinar ajuda pouco.

### Slide 38 — Resultado: melhor que as métricas conhecidas  ·  0:40 (começa aos 27:40)

Em escala, de forma justa: a fórmula prevê cada técnica sem tê-la visto, e as outras métricas recebem o mesmo tipo de ajuste. O R ao quadrado mede quanto da variação conseguimos explicar: zero é nada, um é tudo. O parâmetro da técnica explica menos da metade; o PSNR, quase nada. O IRE chega a 0,91, acima do LPIPS, que é uma métrica de percepção feita com outra rede neural. A barra cinza usa a própria rede para medir: é um teto, não um concorrente.

### Slide 39 — Resultado: técnicas novas e outras redes  ·  0:40 (começa aos 28:20)

Cada ponto deste gráfico é uma técnica, numa dose, numa rede, prevista sem a técnica no ajuste: quanto mais perto da diagonal, melhor. Nas seis técnicas escolhidas depois, que a fórmula nunca viu, o R² foi de 0,97, 0,81 e 0,82. Entre redes, a ordem das condições transfere bem, mas a escala não: o ViT é mais robusto que a média. Medindo um único número de escala no desfoque da rede nova, o R² no ImageNet vai a 0,84, e o do ViT sobe de 0,35 para 0,91.

### Slide 40 — Dose segura, sem rodar a rede  ·  0:50 (começa aos 29:00)

Na prática: aplicamos a técnica em doses crescentes, medimos só o espectro, calculamos o risco e paramos quando ele passa do orçamento. Como a fórmula pode errar numa técnica nova, usamos uma margem de segurança, como um elevador para dez pessoas com a placa dizendo oito. A margem foi calibrada com predição conformal, um método estatístico que dá garantia de cobertura. Sem margem, só um terço a metade das técnicas novas ficavam seguras em todas as redes. Com ela, treze de catorze, e todas as seis técnicas novas. O preço é ser conservadora: recomenda de um terço a metade da dose que seria realmente segura.

### Slide 41 — As hipóteses da revisão, testadas  ·  0:35 (começa aos 29:50)

Fechando o ciclo das três entregas: as sete hipóteses que saíram da revisão. Seis foram confirmadas, e só a da janela segura ficou parcial: em algumas técnicas existe uma faixa em que a imagem melhora sem custo, em outras não.

### Slide 42 — O que levar para casa  ·  0:40 (começa aos 30:25)

Para fechar, quatro lições e três limites. Em imagens limpas, não melhore a imagem sem testar. Se precisar processar, fique abaixo do limiar ou use a dose segura. No JPEG, guarde a cor inteira. E meça a dose pelo que a técnica faz à imagem, principalmente à fase. Os limites: não fizemos o estudo com pessoas, então 'melhorar' aqui é cumprir o que a técnica promete; a garantia da margem foi testada com poucas técnicas; e tudo vale para imagens limpas, em imagens realmente ruins processar pode ajudar.

### Slide 43 — Encerramento  ·  0:20 (começa aos 31:05)

Resumindo numa frase: o que deixa a imagem bonita para nós pode atrapalhar a rede, e dá para prever o quanto olhando a fase da imagem. A revisão, a aplicação e o artigo estão no repositório. Agradecemos a atenção e ficamos à disposição para perguntas.
