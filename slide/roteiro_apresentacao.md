# Roteiro de fala — Quando melhorar piora

Apresentação final de Processamento Digital de Imagens (revisão sistemática + aplicação + artigo).

**Duração planejada:** 30:15 de fala, mais perguntas.

| Parte | Quem | Slides | Tempo |
|---|---|---|---|
| Abertura e revisão sistemática | ? | 1–10 | 10:15 |
| Aplicação | ? | 11–20 | 10:00 |
| Artigo e encerramento | ? | 21–31 | 10:00 |

Dicas: o texto foi escrito para cerca de 120 palavras por minuto, com pausas; nos slides de "Desmistificando", aponte para a imagem enquanto fala; nas passagens de bastão, quem sai chama quem entra pelo nome.

## Autor ?

### Slide 1 — Capa  ·  0:30 (aos 0:00)

O nosso trabalho responde a uma pergunta que parece simples: quando a gente 'melhora' uma imagem antes de entregar para uma rede neural, a rede acerta mais? Vamos mostrar as três entregas da disciplina, a revisão de literatura, a aplicação e o artigo, e já adianto: quase nunca melhora.

### Slide 2 — Três entregas, uma pergunta  ·  0:45 (aos 0:30)

A apresentação segue a ordem em que o trabalho foi feito. Primeiro, a revisão sistemática: o que a literatura já sabia e onde estavam as lacunas. Depois, a aplicação: o sistema que construímos para medir o efeito de cada técnica, que Júlio apresenta. Por fim, o artigo: a fórmula que propomos para prever o dano, que Kamilla apresenta. Cada parte responde a uma pergunta diferente. Ao longo da apresentação, vamos parar em alguns slides chamados 'Desmistificando' para explicar com calma os conceitos mais técnicos, como frequência, limiar e fase. A ideia é que todo mundo consiga acompanhar, mesmo sem ter trabalhado com redes neurais.

### Slide 3 — A pergunta  ·  1:00 (aos 1:15)

Em muitos sistemas de visão, a foto passa por uma etapa de 'melhoria' antes de chegar na rede: tira ruído, deixa mais nítida, aumenta o contraste, comprime para mandar pela internet. A suposição é que, se a imagem fica melhor para o nosso olho, ela fica melhor para a rede. Parece óbvio, mas quase ninguém testa isso de forma sistemática. Foi o que fizemos. Pensem em casos reais: um aplicativo que reconhece plantas e aplica filtros na foto, uma câmera de segurança que comprime o vídeo, um sistema médico que realça o contraste do exame antes de classificar. Em todos, alguém decidiu 'melhorar' a imagem antes da rede, e raramente alguém mediu se isso ajudou.

### Slide 4 — Um exemplo vale mais que mil números  ·  1:15 (aos 2:15)

Antes da teoria, um exemplo. É a mesma foto com doses crescentes de desfoque, em cima, e de nitidez, embaixo. Embaixo de cada uma está quanto a acurácia mudou, na média de 7 redes, nas 50 mil imagens do ImageNet. p.p. quer dizer pontos percentuais: menos 5,5 p.p. significa que, a cada 100 imagens, umas 5 que a rede acertava passam a errar. Repare que o desfoque de sigma 1 quase não se percebe e já custa 5,5 pontos. E a nitidez forte, que a gente acharia 'melhor', também atrapalha. Olhem a segunda foto de cima, com sigma 0,5: dá para ver diferença? Quase nada. Mesmo assim, ela já custa meio ponto. É essa distância entre o que o nosso olho percebe e o que a rede percebe que vamos explorar.

### Slide 5 — Parte 1 — Revisão sistemática  ·  0:15 (aos 3:30)

Começando pela primeira entrega: a revisão sistemática da literatura.

### Slide 6 — Como buscamos  ·  1:30 (aos 3:45)

Uma revisão sistemática é uma busca com regras fixas, para não escolher só os artigos que confirmam o que a gente acha. Delimitamos o escopo com o PICOC: população, intervenção, comparação, desfecho e contexto. Montamos uma string de busca com três blocos: redes neurais, técnicas de pré-processamento e o efeito na classificação. Buscamos em sete bases. Vieram 76 estudos, quase todos do arXiv e do IEEE. Depois dos critérios de inclusão e exclusão e da leitura integral, ficaram 29 estudos, e 20 deles passaram por um formulário estruturado de extração de dados e por um questionário de qualidade. As bases ACM, ScienceDirect, Scopus e SpringerLink não trouxeram nada novo que já não estivesse no arXiv ou no IEEE, o que faz sentido: essa área publica muito em pré-prints e em conferências como CVPR e NeurIPS. A planilha de extração e o protocolo completo estão no repositório.

### Slide 7 — Quatro perguntas de pesquisa  ·  1:00 (aos 5:15)

A revisão foi guiada por quatro perguntas encadeadas. A primeira verifica se o fenômeno existe: as técnicas pioram a rede? A segunda busca a causa. A terceira testa se essa causa dá para medir em números, ligando a energia espectral removida à queda de acerto. A quarta procura as exceções: quando o pré-processamento ajuda. A terceira pergunta foi a menos coberta: só 13 dos 20 estudos com extração formal tocavam nela. Isso já era um sinal da lacuna que acabou virando o centro do nosso artigo.

### Slide 8 — Desmistificando: frequência  ·  1:30 (aos 6:15)

Para entender as respostas, precisamos de um conceito: frequência. Toda imagem pode ser escrita como uma soma de ondas, como uma música é soma de notas graves e agudas. As frequências baixas, os graves, guardam as formas e as manchas grandes. As altas, os agudos, guardam bordas, pelos e texturas. O espectro de Fourier, à direita, mostra quanto de cada frequência a imagem tem: o centro são as baixas, as bordas são as altas. Desfocar é tirar os agudos; aguçar é aumentá-los; comprimir joga fora os que o olho não nota. Um jeito prático de pensar: se você aperta os olhos olhando uma foto, ela fica borrada, mas você ainda reconhece o cachorro. Isso são as frequências baixas. Os pelos, o brilho do olho, a textura do tapete, isso são as altas.

### Slide 9 — O que a literatura responde  ·  1:30 (aos 7:45)

O que os 29 estudos dizem? Primeiro: sim, as técnicas pioram, mas a intensidade varia muito com o protocolo. Num exemplo, o desfoque derrubou o top-5 da VGG-16 de 91 para 61%. Segundo: há quatro explicações complementares: perda de alta frequência, perda de textura, a imagem cair numa região que a rede não conhece, e um erro pequeno que cresce camada a camada. Terceiro, e mais importante para nós: só um estudo, o de Yin e colegas, relaciona a energia espectral à queda de forma quantitativa, e não existe uma curva de dose para as técnicas de melhoria. Quarto: o pré-processamento ajuda quando redistribui a informação em vez de descartá-la. O exemplo citado é o CLAHE, que melhorava um pouco a ResNet-50. Guardem esse: a gente testou. Em resumo, a literatura dizia que o problema existe e dava explicações razoáveis, mas não tinha uma régua para medir. Ninguém conseguia dizer, antes de testar, quanto uma técnica nova ia atrapalhar.

### Slide 10 — Quatro lacunas viraram nossas hipóteses  ·  1:00 (aos 9:15)

A revisão mostrou quatro lacunas. Equalização, aguçamento e super-resolução quase não foram testados. A dose é sempre medida pelo botão do algoritmo, como o sigma, e não pelo que acontece com a imagem. Ninguém separa a rede 'estranhar' a imagem da informação ter sido perdida. E a explicação espectral fica só no discurso. Cada lacuna virou uma hipótese, e para testá-las construímos a aplicação, que ? vai mostrar agora. No total, formulamos sete hipóteses a partir dessas lacunas. Kamilla vai mostrar no final quais foram confirmadas.

## Autor ?

### Slide 11 — Parte 2 — A aplicação  ·  0:15 (aos 10:15)


### Slide 12 — Como a aplicação funciona  ·  1:15 (aos 10:30)

Este é o fluxo da aplicação. Pegamos uma imagem limpa, aplicamos uma técnica numa certa dose, ou um filtro de laboratório que tira uma única faixa de frequência. Depois medimos duas coisas no par original e processada: o espectro de Fourier e a decisão da rede, que fica congelada, sem re-treino, como no uso real. Com isso fazemos a análise de dose e resposta, testamos a adaptação da rede e calibramos a fórmula do artigo, que no fim dá uma dose segura sem precisar rodar a rede. Um detalhe importante do desenho: as mesmas imagens passam por todas as técnicas e por todas as redes. Assim, qualquer diferença vem da técnica, e não de termos sorteado imagens mais fáceis para uma delas. Na estatística, isso se chama desenho pareado.

### Slide 13 — O que testamos  ·  1:00 (aos 11:45)

Testamos 14 técnicas clássicas, das cinco famílias que vimos na disciplina, cada uma em várias intensidades: 106 combinações. Usamos 12 redes já treinadas: 10 CNNs e 2 transformers, o ViT e o Swin. E três bases: CIFAR-10, com imagens minúsculas de 32 pixels; Imagenette, com 10 classes; e o ImageNet completo, com 50 mil imagens e mil classes. Na base completa foram mais de 37 milhões de classificações, umas 8 horas em duas GPUs. Usar três bases foi importante porque o comportamento muda muito com o tamanho da imagem. Muitas conclusões que valiam no CIFAR, com 32 pixels, não valiam no ImageNet, com 224.

### Slide 14 — Técnicas implementadas do zero, e conferidas  ·  1:15 (aos 12:45)

Todas as técnicas foram implementadas do zero, em NumPy, como fizemos nas aulas, e depois comparadas com as bibliotecas de referência, OpenCV, PIL e SciPy, em todas as doses. A diferença média ficou abaixo de 2 níveis de cinza numa escala de 0 a 255. Essa conferência encontrou problemas reais, inclusive nas bibliotecas: o Wiener do SciPy deixava bordas escuras, o bilateral do OpenCV usa outra distância de cor e fica mais fraco, e o CLAHE em imagens pequenas ignora qualquer valor de clip abaixo de 2. O JPEG foi o que mais diferiu, quase 2 níveis de cinza, porque a biblioteca libjpeg usa uma DCT com números inteiros e a nossa usa ponto flutuante. Mesmo assim, o PSNR passa de 37 decibéis, uma diferença invisível.

### Slide 15 — Desmistificando: dose e limiar  ·  1:00 (aos 14:00)

Para analisar os resultados, pegamos emprestado o vocabulário da farmacologia. Dose é a intensidade da técnica, como o sigma do desfoque. O limiar é a dose em que a rede perde 1 ponto de acerto. No gráfico, a acurácia cai conforme o desfoque aumenta, no ImageNet. Ela cruza a linha de menos 1 ponto em sigma 0,55: meio pixel, algo que ninguém percebe olhando. Calculamos também um intervalo de confiança, o que dá uma dose segura conservadora. A vantagem desse vocabulário é poder comparar técnicas diferentes. Em vez de dizer 'o gaussiano piora', a gente diz 'o gaussiano começa a piorar em meio pixel', e isso vale para qualquer rede.

### Slide 16 — Toda técnica tem um limiar, e ele chega cedo  ·  1:00 (aos 15:00)

Este gráfico mostra seis técnicas. Cada linha é uma base. Acima de zero, a técnica ajudaria; abaixo, atrapalha. Em azul, as imagens pequenas: o dano começa cedo e cresce rápido. Nas imagens grandes, as redes aguentam doses maiores, mas todas as técnicas acabam prejudicando. Inclusive as que só adicionam detalhe, como o aguçamento, e as que só redistribuem o brilho, como a equalização. Reparem no gaussiano, o primeiro gráfico: nas imagens pequenas, a curva azul despenca para menos 80 pontos. Nas grandes, cai devagar. Mas o ponto em que começa a cair é praticamente o mesmo, em torno de meio pixel.

### Slide 17 — Aguçar parecia ajudar, mas era ilusão  ·  1:15 (aos 16:00)

No Imagenette, deixar a imagem levemente mais nítida aumentou o acerto em todas as 7 redes, até 2,7 pontos. Parecia a exceção que a literatura sugeria. Mas o Imagenette tem só 10 classes, e a rede escolhe entre mil. Quando olhamos só a escolha entre as 10 classes, as barras verdes, o ganho some. A nitidez só tirou a rede de classes vizinhas que nem estavam na prova, como outra raça de cachorro. No ImageNet completo, onde essas classes estão na prova, a mesma dose custa até 1,5 ponto. E o CLAHE, que a literatura apontava como exceção, só piorou. Uma lição sobre avaliação: o jeito de medir pode criar um ganho que não existe. Para confirmar, pegamos as imagens dessas mesmas 10 classes dentro do ImageNet completo e aplicamos a mesma dose. Nenhuma rede teve ganho estatisticamente significativo.

### Slide 18 — Qual frequência a rede usa?  ·  1:00 (aos 17:15)

Para descobrir qual frequência a rede usa, removemos uma faixa de cada vez, com um filtro ideal, e medimos o estrago. Nas imagens pequenas, à esquerda, qualquer faixa custa pouco. Nas grandes, quase tudo está nos graves: tirar a faixa mais baixa derruba de 30 a 64 pontos. O ViT, a linha cinza escura, depende quase só dela, e é por isso que ele aguenta melhor o desfoque, que mexe nos agudos. Esse filtro ideal é um experimento de laboratório: ninguém usaria na prática, mas ele isola uma faixa de cada vez e mostra onde está a informação que a rede usa.

### Slide 19 — Re-treinar a rede resolve?  ·  1:00 (aos 18:15)

E se a gente re-treinar a rede com as imagens processadas? Depende. No aguçamento e no desfoque, sim: a rede só estava estranhando as imagens, o que se chama mudança de domínio. No desfoque, só reajustar as estatísticas internas da rede, sem treinar nada, já leva o acerto de 39 para 85%. Já no JPEG forte e na mediana, a informação foi jogada fora: mesmo re-treinando, falta até 13 pontos. Isso tem uma consequência prática: se o seu sistema precisa desfocar ou aguçar as imagens, vale re-treinar a rede com elas. Se precisa comprimir muito, re-treinar ajuda pouco, porque a informação já foi embora.

### Slide 20 — Tudo reproduzível  ·  1:00 (aos 19:15)

Por fim, a aplicação foi feita para ser reproduzida. Cada etapa é um comando. Tem 68 testes automáticos, que conferem as técnicas e as contas do espectro, um site com os resultados interativos, e até um kit pronto para um estudo com pessoas, que ainda não aplicamos. O comando safe-dose calcula a dose segura de uma técnica para uma rede sem rodar a rede, que é justamente o que o artigo propõe. 

## Autor ?

### Slide 21 — Parte 3 — O artigo  ·  0:15 (aos 20:15)

### Slide 22 — A tese do artigo  ·  1:00 (aos 20:30)

A tese do artigo cabe numa frase: a dose de um pré-processamento deve ser medida pelo que ele faz com a imagem, e não pelo botão do algoritmo. Medindo assim, técnicas muito diferentes ficam na mesma régua, o dano vira previsível e a previsão vira uma dose segura. O artigo está no formato do IEEE, pensado para eventos como o SIBGRAPI e o BRACIS, e tem quatro contribuições: os limiares, a fórmula, a dose segura e três achados práticos. Ou seja: em vez de dizer 'apliquei um gaussiano com sigma 1', a gente passa a dizer 'essa técnica mexeu tanto na estrutura da imagem', e é isso que permite comparar e prever.

### Slide 23 — Desmistificando: amplitude e fase  ·  1:15 (aos 21:30)

Para entender a fórmula, um último conceito. Cada onda de Fourier tem duas informações: a amplitude, que é quanto daquela onda existe, e a fase, que é onde ela está posicionada. Um experimento clássico: pegamos a amplitude do cachorro e a fase da igreja. O resultado parece... a igreja! E o contrário parece o cachorro. Ou seja, a estrutura da imagem mora na fase. Guardem isso, porque é a peça-chave da fórmula. Esse experimento é de 1981, de Oppenheim e Lim, e é um clássico de processamento de sinais. O que fizemos foi mostrar que ele também explica quando uma rede neural muda de ideia.

### Slide 24 — Nossa fórmula: o Índice de Risco Espectral  ·  1:15 (aos 22:45)

Juntando tudo, criamos o IRE. Ele compara a imagem antes e depois da técnica e soma três coisas: quanta energia mudou em cada frequência, quanto a cor mudou, e quanto a estrutura, a fase, deixou de coincidir com a original. Essa soma é o risco. A chance de a rede mudar de ideia é 1 menos e elevado a menos o risco: risco zero dá chance zero, risco grande dá chance perto de 100%. Os pesos de cada termo são aprendidos uma vez para cada rede. E o mais importante: não precisa rodar a rede para calcular. Por que essa forma, 1 menos exponencial? Porque ela transforma uma soma que pode crescer sem limite numa probabilidade entre zero e um. É a mesma ideia usada em modelos de risco em estatística.

### Slide 25 — Funciona? Melhor que as métricas conhecidas  ·  1:00 (aos 24:00)

Testamos de forma justa: a fórmula prevê cada técnica sem nunca ter visto ela, aprendendo só com as outras 13, e as outras métricas receberam o mesmo tipo de ajuste. O R ao quadrado mede quanto da variação a gente consegue explicar: zero é nada, um é tudo. O parâmetro da técnica, que é como a literatura mede a dose, explica menos da metade. O PSNR, quase nada. O IRE chega a 0,91, acima do LPIPS e do SSIM. A barra cinza usa a própria rede para medir, então é um teto, não um concorrente. O LPIPS, que é uma métrica de percepção feita com outra rede neural, é o concorrente mais forte, e nas imagens pequenas ele até ganha por pouco. Nas grandes, o IRE fica bem à frente.

### Slide 26 — O segredo é a fase  ·  0:45 (aos 25:00)

Como chegamos na fórmula? Começamos só com a energia que mudou: explicava 13%. A curva não linear ajudou pouco: 23%. Quando acrescentamos a perda de fase, saltou para 85%. A cor fechou em 87%. O que muda a decisão da rede não é quanta energia saiu, é o quanto a estrutura deixou de bater com a original. Exatamente o que vimos na troca entre o cachorro e a igreja.

### Slide 27 — De onde vem o dano: o caso do JPEG  ·  1:00 (aos 25:45)

Como a fórmula é uma soma, dá para ver de onde vem o risco. No JPEG padrão, uma parte grande vem da cor. O JPEG normalmente guarda a cor com metade da resolução, porque o olho quase não nota: é a subamostragem 4:2:0. Aqui, ampliado, dá para ver o vermelho do telhado vazando no céu. No gráfico, a parte verde, da cor, cresce com o tamanho da imagem: no ImageNet, é um terço do risco. Mesmo na qualidade 100, onde ninguém vê diferença, isso já custa até 0,6 ponto. Guardando a cor inteira, o 4:4:4, o custo é praticamente zero. Dica de graça. Ou seja, aqui a fórmula não só previu o dano, como apontou a causa e a solução, e conferimos que a solução funciona.

### Slide 28 — Dose segura sem rodar a rede  ·  1:00 (aos 26:45)

Na prática: aplicamos a técnica em doses crescentes, medimos só o espectro, calculamos o risco e paramos quando ele passa do limite. Como a fórmula pode errar numa técnica nova, usamos uma margem de segurança, como um elevador para 10 pessoas com uma placa dizendo 8. Essa margem foi calibrada com um método estatístico chamado predição conformal. Resultado: a dose recomendada foi segura em 13 de 14 técnicas testadas fora da calibração e em todas as 6 técnicas novas que escolhemos depois. O preço é ser conservadora: ela recomenda de um terço a metade da dose que seria realmente segura. Por que não rodar a rede, se é barato? Porque às vezes a rede ainda não existe, ou é de outra empresa, ou a técnica vai ser usada em vários modelos. A fórmula responde antes.

### Slide 29 — As hipóteses da revisão, testadas  ·  1:00 (aos 27:45)

Voltando às lacunas que Beatriz mostrou: cada uma virou uma hipótese, e aqui está o resultado. Seis foram confirmadas: as técnicas pioram com a dose; medir no espectro prevê muito melhor que o parâmetro; a frequência importante depende da resolução e da rede; desfoque e aguçamento são estranhamento, enquanto JPEG e mediana perdem informação; a fase melhora a previsão; e a fórmula funciona em técnicas novas. Só a da janela segura ficou parcial: em algumas técnicas existe uma faixa em que a imagem melhora sem custo, em outras não.

### Slide 30 — O que levar para casa  ·  1:00 (aos 28:45)

Para fechar, quatro lições e três limites. Em imagens limpas, não melhore a imagem sem testar. Se precisar processar, fique abaixo do limiar ou use a dose segura. No JPEG, guarde a cor inteira. E meça a dose pelo que a técnica faz à imagem. Os limites: não fizemos o estudo com pessoas, então 'melhorar' aqui é cumprir o que a técnica promete; a garantia da margem foi testada com poucas técnicas; e tudo vale para imagens limpas, em imagens realmente ruins processar pode ajudar.

### Slide 31 — Encerramento  ·  0:30 (aos 29:45)

Resumindo numa frase: o que deixa a imagem bonita para nós pode atrapalhar a rede, e dá para prever o quanto olhando a fase da imagem. A revisão, a aplicação e o artigo estão no repositório. Agradecemos a atenção e ficamos à disposição para perguntas.
