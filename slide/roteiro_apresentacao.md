# Roteiro de fala — Quando melhorar piora

Apresentação final de Processamento Digital de Imagens: revisão sistemática, aplicação e artigo.
Versão didática: cada conceito é explicado, com imagem ou exemplo, antes de ser usado.

**Duração planejada:** 30:10 de fala (sem contar as perguntas).

| Parte | Quem | Slides | Tempo | Palavras |
|---|---|---|---|---|
| Abertura e revisão sistemática | Júlio | 1–17 | 11:15 | 1195 |
| Aplicação e a fórmula do artigo | Beatriz | 18–31 | 9:45 | 1202 |
| Resultados e conclusão | Kamilla | 32–45 | 9:10 | 959 |

**Dicas.** O texto foi escrito para cerca de 120–125 palavras por minuto, com pausas. Nos slides de "Desmistificando" e nas demonstrações, aponte para a imagem enquanto fala. Cada pessoa termina chamando a próxima pelo nome. Se o tempo apertar, estes slides podem ser resumidos em uma frase: 12 (Quase todos culpam a frequência, poucos a medem); 28 (A fórmula, escrita de verdade); 37 (Resultado 4: bonito para nós × bom para a rede).

## Júlio

### Slide 1 — Capa  ·  0:25 (começa aos 0:00)

Boa tarde, pessoal. Meu nome é Júlio, e comigo estão Beatriz e Kamilla. O nosso trabalho parte de uma pergunta simples: quando a gente 'melhora' uma foto antes de mostrar para uma rede neural, ela acerta mais? Vamos apresentar as três entregas da disciplina e explicar tudo do zero, sem pressupor que vocês já viram o assunto.

### Slide 2 — O problema: "melhorar" a foto antes da rede  ·  0:40 (começa aos 0:25)

Muitos sistemas que reconhecem imagens passam a foto por uma etapa de 'melhoria' antes: tiram ruído, deixam mais nítida, aumentam o contraste, comprimem para mandar pela internet. Pensem num aplicativo que reconhece plantas, numa câmera de segurança, num exame médico. A ideia é: se a foto fica melhor para o nosso olho, deve ficar melhor para a rede. Parece óbvio, mas quase ninguém testa isso com cuidado.

### Slide 3 — Desmistificando: como uma rede classifica uma foto  ·  0:50 (começa aos 1:05)

Antes de tudo, o que é classificar. A rede neural recebe a foto e devolve uma lista de palpites: para cada uma das mil categorias que ela conhece, uma porcentagem de confiança. A resposta é a categoria com mais confiança. Acurácia é a porcentagem de fotos em que essa resposta está certa. Vamos falar muito de 'mudar de ideia': é quando a resposta para a foto processada é diferente da resposta para a foto original. E quando a acurácia cai de 80 para 75 por cento, dizemos que caiu 5 pontos percentuais, o p.p.

### Slide 4 — Um exemplo vale mais que mil números  ·  0:35 (começa aos 1:55)

Um exemplo real. Em cima, a mesma foto cada vez mais desfocada; embaixo, cada vez mais nítida. Embaixo de cada uma, quanto a acurácia caiu, na média de sete redes, em cinquenta mil fotos. Com sigma 1, que mal dá para perceber, já são 5,5 pontos a menos. E a nitidez forte, que parece 'melhor', também atrapalha.

### Slide 5 — Três entregas, quatro partes  ·  0:30 (começa aos 2:30)

A apresentação segue a ordem do trabalho e tem uma cor por entrega. Eu apresento a revisão da literatura, em azul. Beatriz apresenta a aplicação, em verde, e a fórmula do artigo, em laranja. Kamilla fecha com os resultados de tudo. A revisão gerou as perguntas, a aplicação mediu e o artigo transformou os resultados numa ferramenta.

### Slide 6 — Revisão sistemática  ·  0:15 (começa aos 3:00)

Primeira entrega: a revisão da literatura. Antes, vou mostrar o que cada técnica faz e explicar frequência, porque vamos usar esses dois conceitos o tempo todo.

### Slide 7 — As técnicas (1/2): suavizar  ·  0:50 (começa aos 3:15)

Estas são as técnicas que suavizam a foto, normalmente usadas para tirar ruído. Usamos doses fortes e um zoom para dar para ver. O gaussiano troca cada pixel pela média ponderada dos vizinhos: borra tudo por igual. A mediana troca cada pixel pelo valor do meio dos vizinhos, ótima para tirar pontinhos de ruído. O bilateral borra, mas não atravessa bordas fortes: a pele fica lisa e o contorno continua nítido. E o Wiener tenta estimar o que é ruído e tira só isso.

### Slide 8 — As técnicas (2/2): realçar, comprimir, reduzir  ·  0:55 (começa aos 4:05)

Agora as outras famílias. O unsharp masking pega os detalhes, que são a diferença entre a foto e uma versão borrada dela, e soma de volta: a foto fica mais nítida. O laplaciano faz parecido, realçando onde o brilho muda de repente. A equalização de histograma espalha os tons de cinza para usar todo o contraste; o CLAHE faz isso em pedacinhos da foto, com um limite para não exagerar. O JPEG comprime jogando fora detalhe fino e parte da cor. E a última família diminui a foto e depois aumenta de novo, por interpolação ou por uma rede, o que se chama super-resolução.

### Slide 9 — Desmistificando: o que é frequência numa imagem  ·  0:45 (começa aos 5:00)

Agora, frequência. Toda imagem pode ser escrita como uma soma de ondas, como uma música é uma soma de notas graves e agudas. As frequências baixas, os graves, guardam as formas e as manchas grandes: se você aperta os olhos, ainda reconhece o cachorro. As altas, os agudos, guardam bordas, pelos e textura. O espectro de Fourier, à direita, é um mapa de quanto existe de cada frequência: o centro são as baixas, as bordas do quadrado são as altas.

### Slide 10 — Frequência: o que cada técnica faz com ela  ·  0:50 (começa aos 5:45)

E o que as técnicas fazem com as frequências? Em cima, a foto; embaixo, o espectro de cada uma. No gráfico, a linha mostra quanto existe de cada frequência, dos graves à esquerda aos agudos à direita. Desfocar derruba os agudos: a linha laranja despenca e o espectro encolhe para o centro. Aguçar faz o contrário: a linha verde fica acima da original nos agudos. Comprimir com JPEG corta um pouco dos agudos e mexe na cor. Então, quando alguém diz que uma técnica 'mexe na alta frequência', é isto que está acontecendo.

### Slide 11 — Como fizemos a revisão: uma busca com regras  ·  0:45 (começa aos 6:35)

Revisão sistemática é uma busca na literatura com regras definidas antes, para não escolher só os artigos que confirmam o que a gente acha. Foram quatro passos: definir exatamente a pergunta; buscar com a mesma frase de busca em sete bases de artigos; filtrar por critérios fixos, como ser de 2015 em diante e medir a acurácia; e ler cada estudo com uma ficha padronizada. De setenta e seis artigos, ficaram vinte e nove.

### Slide 12 — Quase todos culpam a frequência, poucos a medem  ·  0:35 (começa aos 7:20)

Avaliamos a qualidade de cada estudo com seis perguntas, como 'usa mais de uma rede?' ou 'publica o código?'. Todos medem a acurácia e propõem uma explicação. Mas, apesar de quase todos culparem a 'alta frequência', só doze de vinte medem de fato as frequências. É uma explicação muito repetida e pouco medida.

### Slide 13 — Pergunta 1: as técnicas pioram a rede?  Sim  ·  0:45 (começa aos 7:55)

Primeira pergunta da revisão: as técnicas pioram a rede? Sim. Cada linha é um estudo: o ponto azul é o acerto antes, o laranja depois. O desfoque forte derrubou a VGG-16 de 91 para 61 por cento; muito forte, para 17. Uma rede que tira ruído, usada em fotos que já estavam limpas, tirou 18 pontos. A única exceção era o CLAHE, a equalização por pedacinhos, que melhorava um pouquinho. Guardem esse, porque nós testamos.

### Slide 14 — Pergunta 2: por que piora?  ·  0:45 (começa aos 8:40)

Segunda pergunta: por que piora? A literatura dá quatro explicações, que se somam. Primeira: a técnica apaga detalhes finos, a alta frequência, que a rede usa como pista. Segunda: redes treinadas em fotos reconhecem muito pela textura, como os pelos; tirar a textura confunde. Terceira: a rede só viu fotos normais no treino; uma foto borrada é como alguém falando com sotaque, o que se chama mudança de domínio. Quarta: um erro pequeno na foto vai crescendo a cada camada da rede.

### Slide 15 — Pergunta 3: dá para prever o dano antes de testar?  ·  0:35 (começa aos 9:25)

Terceira pergunta: dá para saber quanto uma técnica vai atrapalhar sem testar? Hoje, não. A única forma é pegar a técnica, rodar a rede em milhares de fotos e medir. Só um estudo, o de Yin e colegas, mediu em números quanto de cada frequência muda. Ninguém construiu uma 'régua' geral, como um termômetro que mede antes de dar febre.

### Slide 16 — Pergunta 4: quando o pré-processamento ajuda?  ·  0:35 (começa aos 10:00)

Quarta pergunta: quando processar a foto ajuda? A literatura mostra uma regra simples. Ajuda quando a foto já estava ruim e a técnica tira só o defeito, ou quando ela apenas redistribui o contraste sem apagar detalhe. Atrapalha quando a foto estava limpa e a técnica apaga detalhe que a rede usava.

### Slide 17 — O que faltava na literatura, e o que fomos testar  ·  0:40 (começa aos 10:35)

Resumindo, faltavam quatro coisas. Técnicas como equalização e aguçamento quase não foram testadas. Todos medem a dose pelo parâmetro do algoritmo, como o sigma, e esse número não vale entre técnicas: sigma 1 no desfoque não dá para comparar com qualidade 90 no JPEG. Ninguém separa a rede só estranhar a foto de a informação ter sumido. E a explicação por frequência fica sem números. Cada lacuna virou algo que fomos testar, e é isso que Beatriz vai mostrar agora.

## Beatriz

### Slide 18 — Aplicação  ·  0:15 (começa aos 11:15)

Valeu, Júlio. Meu nome é Beatriz e vou mostrar a segunda entrega, a aplicação: o sistema que construímos para medir tudo isso. Depois sigo com a fórmula do artigo, e os resultados ficam com Kamilla.

### Slide 19 — As fotos e as redes que usamos  ·  0:50 (começa aos 11:30)

Usamos três bases de fotos. O CIFAR-10 tem fotos minúsculas, de 32 por 32 pixels, em dez categorias, como avião, gato e navio. O Imagenette tem dez categorias do ImageNet em 224 pixels. E o ImageNet é a base mais famosa: usamos as cinquenta mil fotos de teste, de mil categorias. Vejam a diferença de detalhe: a mesma foto em 32 e em 224 pixels. Usamos doze redes já treinadas por outras pessoas e congeladas, ou seja, não reaprendem nada. Dez são CNNs, que olham a foto por janelinhas que deslizam, e duas são transformers, que cortam a foto em pedaços e relacionam os pedaços entre si.

### Slide 20 — O sistema responde cinco perguntas (E0 a E4)  ·  1:00 (começa aos 12:20)

O sistema é organizado em cinco experimentos, que chamamos de E0 a E4, e cada um responde uma pergunta simples. E0: nossas técnicas estão certas? Comparamos com bibliotecas conhecidas. E1: qual frequência a rede usa? Apagamos uma faixa de frequência de cada vez, como na foto, e medimos o estrago. E2, o principal: quanto cada técnica atrapalha em cada dose? E3: dá para prever esse estrago só olhando a foto? É onde nasce a fórmula. E E4: se a rede for re-treinada com as fotos processadas, ela se recupera? Um detalhe importante: todas as técnicas e redes usam exatamente as mesmas fotos, para a comparação ser justa.

### Slide 21 — Programado do zero, e conferido  ·  0:40 (começa aos 13:20)

Em vez de só chamar uma biblioteca pronta, programamos cada técnica nós mesmos, com NumPy, como nas aulas. Mas como saber se está certo? Comparamos pixel a pixel com a versão de bibliotecas famosas, como o OpenCV. Aqui está o bilateral: a nossa versão, a do OpenCV, e a diferença ampliada vinte vezes, que é quase toda branca. Em todas as técnicas, a diferença média ficou abaixo de dois tons, numa escala de 255. E essa conferência achou problemas nas próprias bibliotecas.

### Slide 22 — Artigo: a fórmula  ·  0:15 (começa aos 14:00)

Agora a terceira entrega, o artigo. A ideia central é uma fórmula que olha só a foto antes e depois da técnica e prevê quanto a rede vai piorar. Vou construí-la passo a passo.

### Slide 23 — Desmistificando: a diferença entre duas fotos  ·  0:50 (começa aos 14:15)

Para prever o estrago, o primeiro candidato é medir o quanto a foto mudou. A medida mais comum é o PSNR: compara pixel a pixel, tira a diferença, eleva ao quadrado, faz a média e põe numa escala de decibéis. Quanto maior, mais parecidas: acima de 40 é invisível, perto de 30 já dá para notar. Aqui, a foto comprimida, o mapa da diferença, em que mais escuro é mais diferente, e o PSNR de 33. Há também o SSIM, que compara brilho, contraste e estrutura em pedacinhos, de 0 a 1, e o LPIPS, que usa outra rede neural para julgar a diferença como uma pessoa julgaria. A pergunta é: alguma delas prevê se a rede vai errar?

### Slide 24 — Mesmo PSNR, estragos muito diferentes  ·  0:50 (começa aos 15:05)

Aqui está o problema, com dados reais do ImageNet. À esquerda, uma equalização leve e um JPEG de qualidade 40 têm quase o mesmo PSNR: para essa medida, estragaram a foto igualmente. Mas a rede mudou de ideia em 4 por cento das fotos com a equalização e em 22 com o JPEG: mais de cinco vezes. À direita, nitidez e bilateral, de novo com o mesmo PSNR, e o bilateral faz três vezes mais estrago. A última linha é a previsão da nossa fórmula, o IRE, que vou explicar a seguir: ela acerta a diferença. O que ela enxerga que o PSNR não enxerga?

### Slide 25 — Desmistificando: amplitude e fase  ·  0:40 (começa aos 15:55)

A resposta passa por um conceito de Fourier: cada onda tem duas informações. A amplitude é quanto daquela onda existe; a fase é onde ela está posicionada. Um experimento clássico: juntamos a amplitude do cachorro com a fase da igreja. O resultado parece a igreja! O contrário parece o cachorro. Ou seja, a forma, a estrutura da imagem, mora na fase.

### Slide 26 — A ideia da fórmula: três ingredientes  ·  0:50 (começa aos 16:35)

A nossa fórmula, o Índice de Risco Espectral, ou IRE, compara a foto antes e depois da técnica e mede três coisas. Primeiro, a energia: quanto o brilho mudou em cada frequência, como no mapa de diferença. Segundo, a cor: quanto as cores mudaram, algo que o PSNR quase não vê. Terceiro, a estrutura: quanto a fase, a forma da imagem, deixou de bater com a original, o que acabamos de ver. O risco é a soma desses três, cada um com um peso que a fórmula aprende para cada rede. E o detalhe principal: não precisa rodar a rede.

### Slide 27 — Como a fórmula foi achada, passo a passo  ·  1:05 (começa aos 17:25)

Como chegamos nesses três ingredientes? Por tentativas, sempre com um teste justo: cada versão tinha que prever uma técnica que ela nunca tinha visto, como uma prova com questão inédita. A nota é o R ao quadrado: zero é um chute, um é acerto perfeito. Passo 1, a ideia da literatura: só a energia que mudou. Nota 0,13, quase chute: ela achava que a equalização estragava muito, porque mexe em muita energia, mas não estraga. Passo 2, deixar as primeiras mudanças pesarem mais: 0,23. Passo 3, a virada: acrescentar a estrutura, a fase. A nitidez muda muita coisa, mas mantém a forma, e a nota saltou para 0,85. Passo 4: o JPEG era previsto seis vezes menor do que era, porque faltava a cor. Com ela, 0,87.

### Slide 28 — A fórmula, escrita de verdade  ·  0:35 (começa aos 18:30)

Escrita em matemática, a fórmula é esta, com as mesmas três cores. D é a energia que mudou em cada faixa de frequência; D cor é o mesmo nas cores; e um menos rô é a perda de estrutura, que vale zero quando a fase se mantém. As letras w, c e u são os pesos aprendidos para cada rede, e gama, menor que um, faz as primeiras mudanças pesarem mais.

### Slide 29 — De risco para "chance de mudar de ideia"  ·  0:35 (começa aos 19:05)

E como o risco vira uma chance? Pela conta 1 menos e elevado a menos o risco. Pensem em andar na chuva: cada gota é uma chance de se molhar, e a chance de continuar seco cai rápido com o número de gotas. Aqui, cada pedaço de mudança na foto é uma chance de a rede mudar de ideia. Risco 0,01 dá um por cento; risco 1 dá 63. E se a chance de mudar de ideia for no máximo um por cento, a perda de acerto também será, o que vira uma dose segura.

### Slide 30 — Demonstração 1: o que a fórmula enxerga  ·  0:40 (começa aos 19:40)

Voltando ao par da nitidez com o bilateral, que têm o mesmo PSNR. Na primeira coluna, o que mudou, ampliado: a nitidez mexe em muitas bordas. Na segunda, onde mudou no espectro. Na terceira, a perda de estrutura em cada faixa. A nitidez muda muita coisa, mas a estrutura fica praticamente intacta. O bilateral apaga a textura fina e a estrutura se perde nas frequências altas. É isso que o PSNR mistura e a fórmula separa.

### Slide 31 — Demonstração 2: a fórmula calculada numa foto  ·  0:40 (começa aos 20:20)

Aqui a fórmula foi calculada de verdade nesta foto, com os pesos aprendidos para a ResNet-50. Cada barra é uma técnica, e as cores mostram de onde vem o risco. Para esta foto, ela prevê 6, 4, 18 e 20 por cento de chance de a rede mudar de ideia. Nas cinquenta mil fotos, a ResNet-50 mudou de ideia em 8, 5, 23 e 21 por cento: a ordem e a escala batem. Com isso, passo para Kamilla, que vai mostrar os resultados.

## Kamilla

### Slide 32 — Resultados  ·  0:15 (começa aos 21:00)

Valeu, Beatriz. Meu nome é Kamilla e vou mostrar os resultados: primeiro os da aplicação, técnica por técnica, depois os da fórmula, e fecho com as conclusões.

### Slide 33 — Desmistificando: dose e limiar  ·  0:45 (começa aos 21:15)

Para ler os resultados, dois conceitos. Dose é o quanto aplicamos da técnica, como o sigma do desfoque. Limiar é a dose em que a rede perde um ponto de acerto. No gráfico, o acerto cai conforme o desfoque aumenta e cruza a linha de menos um ponto em sigma 0,55, meio pixel. E para saber se uma diferença é real ou sorte, usamos testes estatísticos que comparam as mesmas fotos antes e depois, e repetimos a conta sorteando as fotos para ter uma margem de erro.

### Slide 34 — Resultado 1: toda técnica tem um limiar  ·  0:40 (começa aos 22:00)

Cada gráfico é uma técnica; cada linha, uma base de fotos. Acima de zero a técnica ajudaria, abaixo atrapalha. Em azul, as fotos pequenas: o estrago começa cedo e cresce rápido. Nas fotos grandes, as redes aguentam doses maiores, mas todas as técnicas acabam atrapalhando, inclusive as que só acrescentam detalhe, como a nitidez.

### Slide 35 — Resultado 2: o mapa dos limiares  ·  0:45 (começa aos 22:40)

Este mapa resume tudo. Cada linha é uma técnica, cada coluna uma rede, e o número é o limiar, a dose em que a rede perde um ponto. Verde quer dizer que a técnica cumpre o que promete, por exemplo dez por cento mais nitidez, antes de atrapalhar a rede. Reparem no desfoque gaussiano: em torno de meio pixel em praticamente todas as redes.

### Slide 36 — Resultado 3: a nitidez parecia ajudar, mas era ilusão  ·  0:50 (começa aos 23:25)

No Imagenette, a nitidez leve aumentou o acerto nas sete redes, até 2,7 pontos. Parecia a exceção. Mas o Imagenette tem só dez categorias, e a rede escolhe entre mil. Contando só as dez, as barras verdes, o ganho some. A nitidez só tirava a rede de categorias vizinhas que nem estavam na prova, como outra raça de cachorro. No ImageNet completo, a mesma dose custa até 1,5 ponto. E o CLAHE, a exceção da literatura, só piorou.

### Slide 37 — Resultado 4: bonito para nós × bom para a rede  ·  0:40 (começa aos 24:15)

E a qualidade que nós vemos? Medimos com o BRISQUE, uma nota automática de qualidade visual, que não precisa da foto original. Cada ponto é uma dose; o canto de cima à direita seria melhor para pessoas e para a rede ao mesmo tempo. Nas fotos pequenas, a foto só fica mais bonita às custas da rede. Nas grandes, a nitidez leve melhora a nota visual quase sem custo: 16 por cento melhor, perdendo só 0,1 ponto.

### Slide 38 — Resultado 5: qual frequência a rede usa  ·  0:45 (começa aos 24:55)

Lembram do experimento E1? Apagamos uma faixa de frequência de cada vez, como nestas fotos: sem as baixas, sobra só o contorno; sem as altas, sobra a foto borrada. No gráfico, quanto a rede perde em cada caso. Nas fotos pequenas, qualquer faixa custa pouco. Nas grandes, quase tudo está nas baixas: tirar as baixas derruba de 30 a 64 pontos. O ViT, um transformer, depende quase só delas, e por isso aguenta melhor o desfoque. Em média, ele é a rede mais resistente; VGG e ResNets, as mais frágeis.

### Slide 39 — Resultado 6: no JPEG, quem atrapalha é a cor  ·  0:45 (começa aos 25:40)

O JPEG guarda a cor com metade da resolução, porque o nosso olho quase não nota. Vejam: à esquerda o pedaço da foto, no meio a informação de cor completa e à direita a cor pela metade, em blocos. No gráfico, a linha azul é o JPEG normal e a laranja guarda a cor inteira. Mesmo na qualidade máxima, cem, o normal já custa até 0,6 ponto, e guardando a cor inteira o custo é praticamente zero. É uma melhoria de graça.

### Slide 40 — Resultado 7: re-treinar a rede resolve?  ·  0:45 (começa aos 26:25)

E se re-treinarmos a rede com as fotos processadas? Depende. No desfoque e na nitidez, sim: a rede só estava estranhando, como quando a gente ouve alguém com sotaque e, com prática, entende. No desfoque, só reajustar umas estatísticas internas da rede, sem treinar nada, já leva o acerto de 39 para 85 por cento. Já no JPEG forte e na mediana, a informação foi embora, como uma página rasgada: mesmo re-treinando, falta até 13 pontos.

### Slide 41 — Resultado 8: a fórmula prevê melhor  ·  0:45 (começa aos 27:10)

Agora os resultados da fórmula. A nota é o R ao quadrado: zero é chute, um é acerto perfeito, como nos exemplos à direita. E o teste é justo: cada técnica é prevista sem ter sido vista, e todas as medidas recebem o mesmo tipo de ajuste. O parâmetro do algoritmo explica menos da metade; o PSNR, quase nada. A nossa fórmula chega a 0,91, acima do LPIPS. A barra cinza usa a própria rede para medir, então é um teto, não um concorrente.

### Slide 42 — Resultado 9: dose segura, sem rodar a rede  ·  0:45 (começa aos 27:55)

Na prática: aplicamos a técnica em doses crescentes, medimos só a foto, calculamos o risco e paramos antes do limite. Como a fórmula pode errar numa técnica nova, deixamos uma folga, como um elevador para dez pessoas com a placa dizendo oito. Calculamos essa folga escondendo cada técnica e vendo o quanto a fórmula errou nela. Sem folga, só um terço a metade das técnicas novas ficavam seguras; com a folga, treze de catorze, e todas as seis técnicas novas.

### Slide 43 — As hipóteses da revisão, testadas  ·  0:30 (começa aos 28:40)

Fechando o ciclo: as hipóteses que saíram das lacunas da revisão. Seis foram confirmadas. Só uma ficou parcial: em algumas técnicas existe uma faixa em que a foto melhora sem custo para a rede; em outras, não.

### Slide 44 — O que levar para casa  ·  0:40 (começa aos 29:10)

Para fechar, quatro lições e três limites. Em fotos limpas, não 'melhore' sem testar. Se precisar processar, fique abaixo do limiar ou use a dose segura. No JPEG, guarde a cor inteira. E meça a dose pelo que a técnica faz com a foto, principalmente com a estrutura. Os limites: não fizemos um estudo com pessoas avaliando as fotos; a folga de segurança foi testada com poucas técnicas; e tudo vale para fotos limpas, em fotos realmente ruins processar pode ajudar.

### Slide 45 — Encerramento  ·  0:20 (começa aos 29:50)

Resumindo numa frase: o que deixa a foto bonita para nós pode atrapalhar a rede, e dá para prever o quanto olhando a estrutura da foto. Revisão, aplicação e artigo estão no repositório. Agradecemos a atenção e ficamos à disposição para perguntas.
