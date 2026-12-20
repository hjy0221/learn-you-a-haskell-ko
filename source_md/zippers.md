---
chapter: 14
title: "지퍼"
---

![hi im chet](assets/images/zippers/60sdude.png){.right width=122 height=407}

하스켈의 순수성은 여러 가지 이점을 가져다주지만, 어떤 문제는 비순수 언어와 다른 방식으로 접근해야 합니다.
참조 투명성 때문에 하스켈에서 두 값이 같은 것을 나타낸다면 어느 쪽을 사용해도 마찬가지입니다.

따라서 5로 가득한 트리(하이파이브일까요?)가 있고 그중 하나를 6으로 바꾸고 싶다면 트리 내의 정확히 어떤 5를 바꿀지 알아낼 방법이 필요합니다.
트리에서 그 값의 위치를 알아야 합니다.
비순수 언어에서는 메모리에서 5가 있는 위치를 기록해 두고 이를 바꿀 수 있습니다.
하지만 하스켈에서는 어느 5이든 같으므로 메모리 내의 위치를 기준으로 구별할 수 없습니다.
또한 실제로 무언가를 *변경*할 수도 없습니다. 트리를 변경한다고 할 때 실제로는 트리를 받아 원래 트리와 비슷하지만 조금 다른 새 트리를 반환한다는 뜻입니다.

한 가지 방법은 트리의 루트부터 바꾸려는 원소까지의 경로를 기억하는 것입니다.
이 트리를 가지고 왼쪽, 오른쪽, 다시 왼쪽으로 가서 그곳의 원소를 바꾸라고 할 수 있습니다.
이 방법은 작동하지만 비효율적일 수 있습니다.
나중에 앞서 바꾼 원소 근처의 다른 원소를 바꾸려면 트리의 루트부터 원소까지 다시 전부 걸어가야 합니다!

이 장에서는 어떤 자료구조의 일부에 초점을 맞춰 원소를 쉽게 변경하고 자료구조 안에서 효율적으로 이동하는 방법을 살펴보겠습니다.
멋지죠!

## 산책하기 {#taking-a-walk}

생물 시간에 배웠듯 나무에는 여러 종류가 있으니 우리 나무를 심는 데 쓸 씨앗을 골라 봅시다.
여기 있습니다:

```{.haskell:hs}
data Tree a = Empty | Node a (Tree a) (Tree a) deriving (Show)
```

우리 트리는 비어 있거나 원소와 두 서브트리를 가진 노드입니다.
여러분에게 무료로 제공하는 멋진 트리의 예입니다!

```{.haskell:hs}
freeTree :: Tree Char
freeTree =
    Node 'P'
        (Node 'O'
            (Node 'L'
                (Node 'N' Empty Empty)
                (Node 'T' Empty Empty)
            )
            (Node 'Y'
                (Node 'S' Empty Empty)
                (Node 'A' Empty Empty)
            )
        )
        (Node 'L'
            (Node 'W'
                (Node 'C' Empty Empty)
                (Node 'R' Empty Empty)
            )
            (Node 'A'
                (Node 'A' Empty Empty)
                (Node 'C' Empty Empty)
            )
        )
```

이 트리를 그림으로 나타내면 다음과 같습니다:

![polly says her back hurts](assets/images/zippers/pollywantsa.png){.center width=780 height=504}

트리에 있는 `W`이 보이나요?
이를 `P`로 바꾸고 싶다고 합시다.
어떻게 할 수 있을까요?
한 가지 방법은 트리에서 먼저 오른쪽, 그다음 왼쪽으로 이동한 위치의 원소를 찾을 때까지 패턴 매칭을 한 뒤 해당 원소를 바꾸는 것입니다.
코드는 다음과 같습니다:

```{.haskell:hs}
changeToP :: Tree Char -> Tree Char
changeToP (Node x l (Node y (Node _ m n) r)) = Node x l (Node y (Node 'P' m n) r)
```

으악!
보기에도 좋지 않고 꽤 헷갈립니다.
여기서 무슨 일이 일어날까요?
트리를 패턴 매칭하여 루트 원소에 `x`(루트의 `'P'`이 됩니다), 왼쪽 서브트리에 `l`이라는 이름을 붙입니다.
오른쪽 서브트리에 이름을 붙이는 대신 추가로 패턴 매칭합니다.
루트가 우리의 `'W'`인 서브트리에 도달할 때까지 이를 반복합니다.
이 작업이 끝나면 트리를 다시 만들되 루트에 `'W'`이 있던 서브트리의 루트에는 이제 `'P'`이 있습니다.

더 좋은 방법이 있을까요?
함수가 트리와 함께 방향 리스트를 받도록 만들어 보면 어떨까요?
방향은 각각 왼쪽과 오른쪽을 나타내는 `L` 또는 `R`이며, 주어진 방향을 따라 도착한 원소를 바꿉니다.
다음과 같습니다:

```{.haskell:hs}
data Direction = L | R deriving (Show)
type Directions = [Direction]

changeToP :: Directions -> Tree Char -> Tree Char
changeToP (L:ds) (Node x l r) = Node x (changeToP ds l) r
changeToP (R:ds) (Node x l r) = Node x l (changeToP ds r)
changeToP [] (Node _ l r) = Node 'P' l r
```

방향 리스트의 첫 원소가 `L`이면 기존 트리와 같되 왼쪽 서브트리의 원소 하나가 `'P'`로 바뀐 새 트리를 구성합니다.
`changeToP`을 재귀 호출할 때 이미 왼쪽으로 이동했으므로 방향 리스트의 꼬리만 전달합니다.
`R`인 경우에도 동일한 작업을 합니다.
방향 리스트가 비어 있다면 목적지에 도착했다는 뜻이므로 주어진 트리와 같되 루트 원소가 `'P'`인 트리를 반환합니다.

트리 전체를 출력하지 않도록 방향 리스트를 받아 목적지의 원소가 무엇인지 알려 주는 함수를 만들어 봅시다:

```{.haskell:hs}
elemAt :: Directions -> Tree a -> a
elemAt (L:ds) (Node _ l _) = elemAt ds l
elemAt (R:ds) (Node _ _ r) = elemAt ds r
elemAt [] (Node x _ _) = x
```

이 함수는 실제로 `changeToP`과 꽤 비슷합니다. 다만 경로상의 정보를 기억하고 트리를 재구성하는 대신 목적지를 제외한 모든 것을 무시합니다.
여기서 `'W'`을 `'P'`로 바꾸고 새 트리에 변경 사항이 반영되었는지 확인합니다:

```{.haskell:hs}
ghci> let newTree = changeToP [R,L] freeTree
ghci> elemAt [R,L] newTree
'P'
```

좋습니다. 잘 작동하는 듯합니다.
이 함수들에서 방향 리스트는 트리의 특정 서브트리 하나를 정확히 가리키므로 일종의 *초점* 역할을 합니다.
예를 들어 방향 리스트 `[R]`은 루트 오른쪽의 서브트리에 초점을 맞춥니다.
빈 방향 리스트는 트리 자체에 초점을 맞춥니다.

이 기법은 멋져 보이지만, 특히 원소를 반복해서 변경할 때 상당히 비효율적일 수 있습니다.
아주 거대한 트리와 트리 맨 아래의 어떤 원소를 가리키는 긴 방향 리스트가 있다고 합시다.
방향 리스트를 따라 트리를 걸어 아래쪽 원소를 바꿉니다.
방금 변경한 원소 근처의 다른 원소를 바꾸고 싶다면 트리의 루트에서 시작해 맨 아래까지 다시 걸어가야 합니다!
정말 번거롭군요.

다음 절에서는 서브트리에 초점을 맞추는 더 나은 방법, 즉 가까운 서브트리로 효율적으로 초점을 옮길 수 있는 방법을 알아보겠습니다.

## 빵 부스러기의 흔적 {#a-trail-of-breadcrumbs}

![whoop dee doo](assets/images/zippers/bread.png){.right width=321 height=250}

좋습니다. 서브트리에 초점을 맞추기 위해 항상 트리의 루트에서 따라가는 방향 리스트보다 나은 방법을 원합니다.
트리의 루트에서 시작하여 왼쪽 또는 오른쪽으로 한 걸음씩 움직이고 빵 부스러기를 남겨 두면 도움이 될까요?
즉 왼쪽으로 가면 왼쪽으로 갔다는 것을 기억하고 오른쪽으로 가면 오른쪽으로 갔다는 것을 기억하는 것입니다.
그래요, 시도해 봅시다.

빵 부스러기를 표현하기 위해 역시 `Direction`(`L` 또는 `R`)의 리스트를 사용하겠습니다. 다만 트리를 내려가면서 방향을 남기므로 이제 방향의 순서가 뒤집힙니다. 그래서 `Directions` 대신 `Breadcrumbs`라고 부르겠습니다:

```{.haskell:hs}
type Breadcrumbs = [Direction]
```

트리와 빵 부스러기를 받아 왼쪽 서브트리로 이동하면서 빵 부스러기 리스트의 머리에 `L`을 추가하는 함수입니다:

```{.haskell:hs}
goLeft :: (Tree a, Breadcrumbs) -> (Tree a, Breadcrumbs)
goLeft (Node _ l _, bs) = (l, L:bs)
```

루트의 원소와 오른쪽 서브트리를 무시하고 왼쪽 서브트리와 기존 빵 부스러기의 머리에 `L`을 붙인 리스트를 반환합니다.
오른쪽으로 가는 함수입니다:

```{.haskell:hs}
goRight :: (Tree a, Breadcrumbs) -> (Tree a, Breadcrumbs)
goRight (Node _ _ r, bs) = (r, R:bs)
```

같은 방식으로 작동합니다.
이 함수들로 `freeTree`에서 오른쪽, 그리고 왼쪽으로 이동해 봅시다:

```{.haskell:hs}
ghci> goLeft (goRight (freeTree, []))
(Node 'W' (Node 'C' Empty Empty) (Node 'R' Empty Empty),[L,R])
```

![almostthere](assets/images/zippers/almostzipper.png){.left width=399 height=224}

좋습니다. 이제 루트에 `'W'`, 왼쪽 서브트리의 루트에 `'C'`, 오른쪽 서브트리의 루트에 `'R'`이 있는 트리를 얻었습니다.
먼저 오른쪽, 다음 왼쪽으로 갔으므로 빵 부스러기는 `[L,R]`입니다.

트리 안에서의 이동을 더 명확하게 하려면 다음처럼 정의한 `-:` 함수를 사용할 수 있습니다:

```{.haskell:hs}
x -: f = f x
```

이를 사용하면 먼저 값, 다음 `-:`, 마지막으로 함수를 작성하여 함수를 값에 적용할 수 있습니다.
따라서 `goRight (freeTree, [])` 대신 `(freeTree, []) -: goRight`이라고 쓸 수 있습니다.
이를 이용하면 먼저 오른쪽으로 갔다가 왼쪽으로 간다는 점이 더 잘 드러나도록 앞의 코드를 다시 작성할 수 있습니다:

```{.haskell:hs}
ghci> (freeTree, []) -: goRight -: goLeft
(Node 'W' (Node 'C' Empty Empty) (Node 'R' Empty Empty),[L,R])
```

### 다시 위로 올라가기 

이제 트리에서 위로 올라가고 싶다면 어떨까요?
빵 부스러기를 보면 현재 트리가 부모의 왼쪽 서브트리이고 그 부모가 다시 그 부모의 오른쪽 서브트리라는 것을 알 수 있지만 그뿐입니다.
트리 위로 올라가는 데 필요한 현재 서브트리의 부모에 관한 정보는 충분하지 않습니다.
빵 부스러기 하나에는 우리가 선택한 방향 외에도 위로 돌아가는 데 필요한 나머지 모든 자료가 들어 있어야 할 듯합니다.
이 경우에는 부모 트리의 원소와 오른쪽 서브트리입니다.

일반적으로 빵 부스러기 하나에는 부모 노드를 재구성할 데 필요한 모든 자료가 들어 있어야 합니다.
따라서 우리가 선택하지 않은 모든 경로의 정보와 선택한 방향을 알고 있어야 하지만 현재 초점을 맞춘 서브트리를 포함해서는 안 됩니다.
이미 튜플의 첫 번째 구성 요소에 그 서브트리가 있으므로 빵 부스러기에도 있다면 정보가 중복되기 때문입니다.

빵 부스러기에 왼쪽과 오른쪽으로 이동할 때 이전에 무시했던 모든 정보도 담도록 수정합시다.
`Direction` 대신 새로운 자료형을 만들어 보겠습니다:

```{.haskell:hs}
data Crumb a = LeftCrumb a (Tree a) | RightCrumb a (Tree a) deriving (Show)
```

이제 단순한 `L` 대신 이동하기 전 노드의 원소와 방문하지 않은 오른쪽 트리도 담는 `LeftCrumb`가 있습니다.
`R` 대신 이동하기 전 노드의 원소와 방문하지 않은 왼쪽 트리를 담는 `RightCrumb`가 있습니다.

이제 이 빵 부스러기에는 우리가 걸어온 트리를 재구성하는 데 필요한 모든 자료가 들어 있습니다.
지나온 방향보다 훨씬 많은 정보를 담고 있으므로 이제는 보통의 빵 부스러기라기보다 걸어가면서 남기는 플로피 디스크에 가깝습니다.

본질적으로 이제 빵 부스러기 각각은 구멍이 뚫린 트리 노드와 같습니다.
트리 깊숙이 이동하면 빵 부스러기는 이동하기 전 노드에 있던 정보 중 우리가 초점을 맞추기로 한 서브트리를 *제외한* 모든 정보를 담습니다.
구멍이 어디에 있는지도 기록해야 합니다.
`LeftCrumb`의 경우 왼쪽으로 이동했으므로 빠진 서브트리는 왼쪽 서브트리라는 사실을 압니다.

이를 반영하도록 자료형 동의어 `Breadcrumbs`도 바꿉시다:

```{.haskell:hs}
type Breadcrumbs a = [Crumb a]
```

다음으로 `goLeft`과 `goRight` 함수를 변경하여 이전처럼 선택하지 않은 경로의 정보를 무시하는 대신 빵 부스러기에 저장해야 합니다.
`goLeft`입니다:

```{.haskell:hs}
goLeft :: (Tree a, Breadcrumbs a) -> (Tree a, Breadcrumbs a)
goLeft (Node x l r, bs) = (l, LeftCrumb x r:bs)
```

기존의 `goLeft`과 매우 비슷하지만 빵 부스러기 리스트의 머리에 단순히 `L`을 추가하는 대신 왼쪽으로 갔음을 나타내는 `LeftCrumb`을 추가합니다. 그리고 `LeftCrumb`에 이동 전 노드의 원소(`x`입니다)와 방문하지 않은 오른쪽 서브트리를 담습니다.

이 함수는 현재 초점을 맞춘 트리가 `Empty`가 아니라고 가정함에 주의하세요.
빈 트리에는 서브트리가 없으므로 빈 트리에서 왼쪽으로 가려고 하면 `Node`에 대한 패턴 매칭에 성공하지 못하고 `Empty`를 처리하는 패턴도 없어서 오류가 발생합니다.

`goRight`도 비슷합니다:

```{.haskell:hs}
goRight :: (Tree a, Breadcrumbs a) -> (Tree a, Breadcrumbs a)
goRight (Node x l r, bs) = (r, RightCrumb x l:bs)
```

이전에는 왼쪽과 오른쪽으로 이동할 수 있었습니다.
이제 부모 노드와 방문하지 않은 경로에 관한 정보를 기억함으로써 실제로 위로 돌아갈 수 있게 되었습니다.
`goUp` 함수입니다:

```{.haskell:hs}
goUp :: (Tree a, Breadcrumbs a) -> (Tree a, Breadcrumbs a)
goUp (t, LeftCrumb x r:bs) = (Node x t r, bs)
goUp (t, RightCrumb x l:bs) = (Node x l t, bs)
```

![asstronaut](assets/images/zippers/asstronaut.png){.left width=511 height=433}

트리 `t`에 초점을 맞추고 있으며 가장 최근 `Crumb`이 무엇인지 확인합니다.
`LeftCrumb`이라면 우리 트리 `t`가 왼쪽 서브트리인 새 트리를 구성하고 방문하지 않았던 오른쪽 서브트리와 원소에 관한 정보로 `Node`의 나머지를 채웁니다.
말하자면 뒤로 이동해 마지막 빵 부스러기를 주워 부모 트리를 재구성했으므로 새 빵 부스러기 리스트에는 그것이 들어 있지 않습니다.

이미 트리 꼭대기에 있는데 위로 가려고 하면 이 함수가 오류를 일으킨다는 데 주의하세요.
나중에 `Maybe` 모나드로 초점을 움직일 때 발생할 수 있는 실패를 표현하겠습니다.

`Tree a`와 `Breadcrumbs a`의 쌍이 있다면 전체 트리를 다시 만드는 데 필요한 모든 정보를 보유하면서 하나의 서브트리에 초점을 맞출 수 있습니다.
이 방식은 위, 왼쪽, 오른쪽으로 쉽게 이동할 수도 있게 합니다.
이처럼 자료구조에서 초점을 맞춘 부분과 그 주변을 담은 쌍을 지퍼라고 부릅니다. 자료구조 위아래로 초점을 이동하는 것이 평범한 바지의 지퍼 작동과 비슷하기 때문입니다.
따라서 다음과 같이 자료형 동의어를 만들면 좋겠습니다:

```{.haskell:hs}
type Zipper a = (Tree a, Breadcrumbs a)
```

자료구조의 일부에 초점을 맞춘다는 점이 더 명확하므로 자료형 동의어를 `Focus`라고 부르고 싶지만 이런 구조를 설명하는 데 지퍼라는 용어가 더 널리 쓰이므로 `Zipper`를 사용하겠습니다.

### 초점을 맞춘 트리 조작하기 

이제 위아래로 움직일 수 있으니 지퍼가 초점을 맞춘 서브트리의 루트 원소를 변경하는 함수를 만들어 봅시다:

```{.haskell:hs}
modify :: (a -> a) -> Zipper a -> Zipper a
modify f (Node x l r, bs) = (Node (f x) l r, bs)
modify f (Empty, bs) = (Empty, bs)
```

노드에 초점을 맞추고 있다면 함수 `f`로 루트 원소를 변경합니다.
빈 트리에 초점을 맞추고 있다면 그대로 둡니다.
이제 트리에서 시작해 원하는 곳으로 가서 원소를 변경하고 그 원소에 계속 초점을 맞춰 쉽게 위아래로 더 이동할 수 있습니다.
예를 들어:

```{.haskell:hs}
ghci> let newFocus = modify (\_ -> 'P') (goRight (goLeft (freeTree,[])))
```

왼쪽, 오른쪽으로 이동한 뒤 루트 원소를 `'P'`로 교체합니다.
`-:`을 사용하면 훨씬 읽기 쉽습니다:

```{.haskell:hs}
ghci> let newFocus = (freeTree,[]) -: goLeft -: goRight -: modify (\_ -> 'P')
```

그런 다음 원하면 위로 올라가 원소를 신비로운 `'X'`로 바꿀 수도 있습니다:

```{.haskell:hs}
ghci> let newFocus2 = modify (\_ -> 'X') (goUp newFocus)
```

또는 `-:`으로 작성하면:

```{.haskell:hs}
ghci> let newFocus2 = newFocus -: goUp -: modify (\_ -> 'X')
```

위로 올라가기는 쉽습니다. 남겨 둔 빵 부스러기가 초점을 맞추지 않은 자료구조 부분을 이루는데, 양말을 뒤집는 것처럼 거꾸로 되어 있기 때문입니다.
그래서 위로 가고 싶을 때 루트에서 시작해 다시 내려올 필요 없이 뒤집힌 트리의 맨 위를 꺼내 그 일부를 원래대로 뒤집어 초점에 더하면 됩니다.

각 노드의 서브트리가 비어 있더라도 노드에는 서브트리가 두 개 있습니다.
따라서 빈 서브트리에 초점을 맞추고 있다면 비어 있지 않은 서브트리로 교체하여 잎 노드에 트리를 붙일 수 있습니다.
코드는 간단합니다:

```{.haskell:hs}
attach :: Tree a -> Zipper a -> Zipper a
attach t (_, bs) = (t, bs)
```

트리와 지퍼를 받아 초점이 주어진 트리로 교체된 새 지퍼를 반환합니다.
이렇게 빈 서브트리를 새 트리로 교체하여 트리를 확장할 수 있을 뿐 아니라 기존 서브트리 전체도 교체할 수 있습니다.
`freeTree`의 맨 왼쪽에 트리를 붙여 봅시다:

```{.haskell:hs}
ghci> let farLeft = (freeTree,[]) -: goLeft -: goLeft -: goLeft -: goLeft
ghci> let newFocus = farLeft -: attach (Node 'Z' Empty Empty)
```

`newFocus`은 이제 방금 붙인 트리에 초점을 맞추고 나머지 트리는 빵 부스러기에 거꾸로 들어 있습니다.
`goUp`을 써서 트리 꼭대기까지 올라간다면 `freeTree`와 같으면서 맨 왼쪽에 `'Z'`가 추가된 트리가 될 것입니다.

### 맑고 신선한 공기가 있는 꼭대기까지 곧장 올라가겠어! 

무엇에 초점을 맞추고 있든 트리의 꼭대기까지 올라가는 함수는 아주 쉽게 만들 수 있습니다.
여기 있습니다:

```{.haskell:hs}
topMost :: Zipper a -> Zipper a
topMost (t,[]) = (t,[])
topMost z = topMost (goUp z)
```

정보가 풍부해진 빵 부스러기 흔적이 비어 있다면 이미 트리 루트에 있다는 뜻이므로 현재 초점을 반환합니다.
그렇지 않다면 위로 올라가 부모 노드에 초점을 맞춘 뒤 `topMost`을 재귀적으로 적용합니다.
이제 트리를 왼쪽, 오른쪽, 위로 이동하며 `modify`와 `attach`를 적용하고, 수정이 끝나면 `topMost`으로 트리의 루트에 초점을 맞춰 전체 관점에서 변경 결과를 확인할 수 있습니다.

## 리스트에 초점 맞추기 {#focusing-on-lists}

지퍼는 거의 모든 자료구조에 사용할 수 있으므로 리스트의 부분 리스트에 초점을 맞추는 데도 사용할 수 있다는 것은 놀랍지 않습니다.
리스트는 트리와 상당히 비슷합니다. 트리의 노드에는 원소(또는 원소가 없음)와 여러 서브트리가 있는 반면 리스트의 노드에는 원소 하나와 부분 리스트 하나만 있습니다.
우리가 [implemented our own lists](making-our-own-types-and-typeclasses.html#recursive-data-structures)을 했을 때 자료형을 다음과 같이 정의했습니다:

```{.haskell:hs}
data List a = Empty | Cons a (List a) deriving (Show, Read, Eq, Ord)
```

![the best damn thing](assets/images/zippers/picard.png){.right width=355 height=380}

이것을 이진 트리의 정의와 비교하면 각 노드에 서브트리가 하나뿐인 트리로 리스트를 볼 수 있다는 것을 쉽게 이해할 수 있습니다.

`[1,2,3]` 같은 리스트는 `1:2:3:[]`로 작성할 수 있습니다.
리스트의 머리인 `1`과 리스트의 꼬리인 `2:3:[]`로 구성됩니다.
이어서 `2:3:[]`도 머리 `2`과 꼬리 `3:[]`을 가집니다.
`3:[]`에서는 `3`이 머리이고 꼬리는 빈 리스트 `[]`입니다.

리스트의 지퍼를 만들어 봅시다.
리스트 안에서 초점을 부분 리스트로 옮기려면 앞이나 뒤로 이동합니다(트리에서는 위, 왼쪽, 오른쪽으로 이동했습니다).
초점을 맞춘 부분은 서브트리이며 추가로 앞으로 이동하면서 빵 부스러기를 남깁니다.
리스트의 빵 부스러기 하나는 무엇으로 구성될까요?
이진 트리를 다룰 때 빵 부스러기는 부모 노드의 루트 원소와 우리가 선택하지 않은 모든 서브트리를 담아야 한다고 했습니다.
왼쪽으로 갔는지 오른쪽으로 갔는지도 기억해야 했습니다.
즉 초점을 맞추기로 한 서브트리를 제외한 노드의 모든 정보를 담아야 했습니다.

리스트는 트리보다 단순하므로 리스트 안으로 더 깊이 들어가는 길이 하나뿐이라 왼쪽이나 오른쪽으로 갔는지 기억할 필요가 없습니다.
각 노드에 서브트리가 하나뿐이므로 선택하지 않은 경로도 기억할 필요가 없습니다.
이전 원소만 기억하면 될 것 같습니다.
`[3,4,5]` 같은 리스트가 있고 이전 원소가 `2`였다는 것을 안다면 그 원소를 리스트 머리에 붙여 `[2,3,4,5]`를 얻는 것만으로 뒤로 갈 수 있습니다.

여기서 빵 부스러기 하나는 그저 원소이므로 트리 지퍼를 위한 `Crumb` 자료형을 만들었을 때처럼 자료형 속에 넣을 필요가 없습니다:

```{.haskell:hs}
type ListZipper a = ([a],[a])
```

첫 리스트는 초점을 맞춘 리스트를 나타내며 둘째 리스트는 빵 부스러기 리스트입니다.
리스트에서 앞뒤로 움직이는 함수를 만들어 봅시다:

```{.haskell:hs}
goForward :: ListZipper a -> ListZipper a
goForward (x:xs, bs) = (xs, x:bs)

goBack :: ListZipper a -> ListZipper a
goBack (xs, b:bs) = (b:xs, bs)
```

앞으로 이동할 때는 현재 리스트의 꼬리에 초점을 맞추고 머리 원소를 빵 부스러기로 남깁니다.
뒤로 이동할 때는 가장 최근 빵 부스러기를 꺼내 리스트 앞에 붙입니다.

두 함수가 작동하는 모습입니다:

```{.haskell:hs}
ghci> let xs = [1,2,3,4]
ghci> goForward (xs,[])
([2,3,4],[1])
ghci> goForward ([2,3,4],[1])
([3,4],[2,1])
ghci> goForward ([3,4],[2,1])
([4],[3,2,1])
ghci> goBack ([4],[3,2,1])
([3,4],[2,1])
```

리스트의 경우 빵 부스러기는 우리 리스트의 일부를 뒤집은 것에 지나지 않음을 알 수 있습니다.
떠나는 원소는 항상 빵 부스러기의 머리로 들어가므로, 뒤로 갈 때 그 머리에서 원소를 꺼내 초점의 머리로 만드는 것만으로 쉽게 이동할 수 있습니다.

이는 실제로 지퍼의 손잡이가 위아래로 움직이는 것처럼 보이므로 왜 지퍼라고 부르는지도 더 쉽게 알 수 있습니다.

텍스트 편집기를 만든다면 문자열 리스트로 현재 열려 있는 텍스트의 줄을 표현하고 지퍼를 사용하여 커서가 어떤 줄에 초점을 맞추고 있는지 알 수 있습니다.
지퍼를 사용하면 텍스트 어디에나 새 줄을 삽입하거나 기존 줄을 삭제하는 것도 더 쉬워집니다.

## 아주 간단한 파일 시스템 {#a-very-simple-file-system}

이제 지퍼가 어떻게 작동하는지 알았으니 트리로 아주 간단한 파일 시스템을 표현하고 그 파일 시스템의 지퍼를 만들어 봅시다. 그러면 평소 파일 시스템을 돌아다닐 때처럼 폴더 사이를 이동할 수 있습니다.

일반적인 계층적 파일 시스템을 단순하게 보면 대부분 파일과 폴더로 이루어져 있습니다.
파일은 이름이 붙은 데이터 단위이고, 폴더는 파일을 정리하기 위해 사용되며 파일이나 다른 폴더를 포함할 수 있습니다.
따라서 파일 시스템의 항목은 이름과 데이터를 가진 파일이거나, 이름과 파일 또는 폴더인 여러 항목을 가진 폴더라고 합시다.
이를 표현하는 자료형과 각각 무엇인지 알 수 있도록 만든 자료형 동의어입니다:

```{.haskell:hs}
type Name = String
type Data = String
data FSItem = File Name Data | Folder Name [FSItem] deriving (Show)
```

파일에는 이름과 담고 있는 데이터를 나타내는 두 문자열이 있습니다.
폴더에는 이름인 문자열과 항목 리스트가 있습니다.
리스트가 비어 있다면 빈 폴더입니다.

몇 개의 파일과 하위 폴더가 있는 폴더입니다:

```{.haskell:hs}
myDisk :: FSItem
myDisk =
    Folder "root"
        [ File "goat_yelling_like_man.wmv" "baaaaaa"
        , File "pope_time.avi" "god bless"
        , Folder "pics"
            [ File "ape_throwing_up.jpg" "bleargh"
            , File "watermelon_smash.gif" "smash!!"
            , File "skull_man(scary).bmp" "Yikes!"
            ]
        , File "dijon_poupon.doc" "best mustard"
        , Folder "programs"
            [ File "fartwizard.exe" "10gotofart"
            , File "owl_bandit.dmg" "mov eax, h00t"
            , File "not_a_virus.exe" "really not a virus"
            , Folder "source code"
                [ File "best_hs_prog.hs" "main = print (fix error)"
                , File "random.hs" "main = print 4"
                ]
            ]
        ]
```

사실 지금 제 디스크에 들어 있는 내용입니다.

### 파일 시스템을 위한 지퍼 

![spongedisk](assets/images/zippers/spongedisk.png){.right width=243 height=271}

이제 파일 시스템이 있으니 그 안을 자유롭게 돌아다니면서 파일과 폴더를 추가하고 수정하며 제거할 수 있는 지퍼만 있으면 됩니다.
이진 트리 및 리스트에서처럼 방문하지 않기로 한 모든 것의 정보가 담긴 빵 부스러기를 남길 것입니다.
앞에서 말했듯 하나의 빵 부스러기는 노드와 비슷하되 현재 초점을 맞춘 서브트리 외의 모든 것을 담고 있어야 합니다.
다시 위로 이동할 때 이전 초점을 빈자리에 끼워 넣을 수 있도록 구멍이 어디에 있는지도 기록해야 합니다.

이 경우 빵 부스러기는 현재 선택한 폴더가 빠진 폴더와 같아야 합니다.
왜 파일처럼 만들지 않느냐고요?
파일에 초점을 맞추면 파일 시스템 안에서 더 깊이 들어갈 수 없으므로 파일에서 왔다는 빵 부스러기를 남기는 것은 의미가 없습니다.
파일은 일종의 빈 트리와 같습니다.

폴더 `"root"`에 초점을 맞추다가 파일 `"dijon_poupon.doc"`에 초점을 맞춘다면 남길 빵 부스러기는 어떻게 생겼어야 할까요?
부모 폴더의 이름과 함께 초점을 맞춘 파일 앞에 있는 항목들과 뒤에 있는 항목들을 담아야 합니다.
따라서 필요한 것은 `Name`과 항목 리스트 두 개뿐입니다.
초점을 맞춘 항목 앞의 항목들과 뒤의 항목들을 별개의 리스트에 저장하면 위로 이동할 때 그 항목을 정확히 어디에 놓을지 알 수 있습니다.
이렇게 구멍이 있는 위치를 알 수 있습니다.

파일 시스템용 빵 부스러기 자료형입니다:

```{.haskell:hs}
data FSCrumb = FSCrumb Name [FSItem] [FSItem] deriving (Show)
```

그리고 지퍼의 자료형 동의어입니다:

```{.haskell:hs}
type FSZipper = (FSItem, [FSCrumb])
```

계층에서 위로 돌아가기는 매우 간단합니다.
가장 최근 빵 부스러기를 꺼내 현재 초점과 빵 부스러기로 새 초점을 조립하면 됩니다.
다음처럼요:

```{.haskell:hs}
fsUp :: FSZipper -> FSZipper
fsUp (item, FSCrumb name ls rs:bs) = (Folder name (ls ++ [item] ++ rs), bs)
```

빵 부스러기가 부모 폴더의 이름과 폴더 안에서 초점을 맞춘 항목 앞의 항목들(`ls`), 뒤의 항목들(`rs`)을 알고 있었으므로 위로 이동하기는 쉬웠습니다.

파일 시스템 안으로 더 깊이 들어가려면 어떨까요?
`"root"`에 있고 `"dijon_poupon.doc"`에 초점을 맞추고 싶다면 남기는 빵 부스러기는 이름 `"root"`과 `"dijon_poupon.doc"` 앞뒤의 항목들을 포함할 것입니다.

이름을 받아 현재 초점을 맞춘 폴더에 있는 파일이나 폴더에 초점을 맞추는 함수입니다:

```{.haskell:hs}
import Data.List (break)

fsTo :: Name -> FSZipper -> FSZipper
fsTo name (Folder folderName items, bs) =
    let (ls, item:rs) = break (nameIs name) items
    in  (item, FSCrumb folderName ls rs:bs)

nameIs :: Name -> FSItem -> Bool
nameIs name (Folder folderName _) = name == folderName
nameIs name (File fileName _) = name == fileName
```

`fsTo`는 `Name`과 `FSZipper`를 받아 주어진 이름의 파일에 초점을 맞춘 새 `FSZipper`를 반환합니다.
그 파일은 현재 초점을 맞춘 폴더에 있어야 합니다.
이 함수는 모든 곳을 검색하지 않고 현재 폴더만 살펴봅니다.

![wow cool great](assets/images/zippers/cool.png){.left width=205 height=197}

먼저 `break`로 폴더 내의 항목 리스트를 찾는 파일 앞에 있는 항목들과 뒤에 있는 항목들로 나눕니다.
기억하시겠지만 `break`는 술어와 리스트를 받아 두 리스트의 쌍을 반환합니다.
쌍의 첫 리스트에는 술어가 `False`를 반환하는 항목들이 들어 있습니다.
그런 다음 어떤 항목에서 술어가 `True`를 반환하면 그 항목과 리스트의 나머지를 쌍의 두 번째 요소에 넣습니다.
이름과 파일 시스템 항목을 받아 이름이 일치하면 `True`를 반환하는 `nameIs`라는 보조 함수를 만들었습니다.

이제 `ls`는 찾는 항목 앞의 항목들을 담는 리스트, `item`은 바로 그 항목, `rs`는 폴더에서 그 뒤에 오는 항목들의 리스트입니다.
이것을 얻었으니 `break`에서 얻은 항목을 초점으로 제시하고 필요한 모든 자료를 갖춘 빵 부스러기를 구성합니다.

찾는 이름이 폴더에 없다면 패턴 `item:rs`가 빈 리스트에 매칭하려고 하여 오류가 발생한다는 점에 유의하세요.
또 현재 초점이 폴더가 아닌 파일이라면 역시 오류가 나서 프로그램이 중단됩니다.

이제 파일 시스템에서 위아래로 이동할 수 있습니다.
루트에서 시작하여 파일 `"skull_man(scary).bmp"`로 걸어가 봅시다:

```{.haskell:hs}
ghci> let newFocus = (myDisk,[]) -: fsTo "pics" -: fsTo "skull_man(scary).bmp"
```

`newFocus`는 이제 파일 `"skull_man(scary).bmp"`에 초점을 맞춘 지퍼입니다.
지퍼의 첫 번째 구성 요소(초점 자체)를 꺼내 정말 그런지 확인합시다:

```{.haskell:hs}
ghci> fst newFocus
File "skull_man(scary).bmp" "Yikes!"
```

위로 이동한 다음 이웃 파일 `"watermelon_smash.gif"`에 초점을 맞춰 봅시다:

```{.haskell:hs}
ghci> let newFocus2 = newFocus -: fsUp -: fsTo "watermelon_smash.gif"
ghci> fst newFocus2
File "watermelon_smash.gif" "smash!!"
```

### 파일 시스템 조작하기 

이제 파일 시스템을 탐색하는 방법을 아니까 조작은 쉽습니다.
현재 초점을 맞춘 파일이나 폴더의 이름을 변경하는 함수입니다:

```{.haskell:hs}
fsRename :: Name -> FSZipper -> FSZipper
fsRename newName (Folder name items, bs) = (Folder newName items, bs)
fsRename newName (File name dat, bs) = (File newName dat, bs)
```

이제 `"pics"` 폴더의 이름을 `"cspi"`로 바꿀 수 있습니다:

```{.haskell:hs}
ghci> let newFocus = (myDisk,[]) -: fsTo "pics" -: fsRename "cspi" -: fsUp
```

`"pics"` 폴더로 내려가 이름을 바꾼 뒤 다시 위로 이동했습니다.

현재 폴더에 새 항목을 만드는 함수는 어떨까요?
보세요:

```{.haskell:hs}
fsNewFile :: FSItem -> FSZipper -> FSZipper
fsNewFile item (Folder folderName items, bs) =
    (Folder folderName (item:items), bs)
```

아주 쉽습니다.
폴더가 아닌 파일에 초점을 맞춘 상태에서 항목을 추가하려고 하면 프로그램이 중단된다는 점에 유의하세요.

`"pics"` 폴더에 파일을 추가한 뒤 다시 루트로 이동해 봅시다:

```{.haskell:hs}
ghci> let newFocus = (myDisk,[]) -: fsTo "pics" -: fsNewFile (File "heh.jpg" "lol") -: fsUp
```

이 모든 것에서 정말 멋진 점은 파일 시스템을 수정할 때 실제로 제자리에서 수정하지 않고 완전히 새로운 파일 시스템을 반환한다는 것입니다.
그래서 이전 파일 시스템(여기서는 `myDisk`)과 새 파일 시스템(`newFocus`의 첫 번째 구성 요소)에 모두 접근할 수 있습니다.
즉 지퍼를 사용하면 버전 관리를 공짜로 얻습니다. 말하자면 자료구조를 변경한 후에도 언제든 이전 버전을 참조할 수 있다는 뜻입니다.
이것은 지퍼에만 고유한 것이 아니라 자료구조가 불변인 하스켈의 속성입니다.
하지만 지퍼를 이용하면 자료구조 안에서 쉽고 효율적으로 이동할 수 있어서 하스켈 자료구조의 영속성이 진정한 빛을 발하기 시작합니다.

## 발걸음을 조심하세요 {#watch-your-step}

지금까지는 이진 트리, 리스트, 파일 시스템 등 자료구조를 걸어 다니면서 너무 멀리 가서 떨어지는 경우를 별로 신경 쓰지 않았습니다.
예를 들어 `goLeft` 함수는 이진 트리 지퍼를 받아 왼쪽 서브트리로 초점을 이동합니다:

```{.haskell:hs}
goLeft :: Zipper a -> Zipper a
goLeft (Node x l r, bs) = (l, LeftCrumb x r:bs)
```

![falling for you](assets/images/zippers/bigtree.png){.right width=247 height=367}

하지만 출발하는 트리가 빈 트리라면 어떨까요?
즉 `Node`가 아니라 `Empty`라면요?
이 경우 패턴 매칭에 실패하고 서브트리가 전혀 없는 빈 트리를 처리하는 패턴도 만들지 않았으므로 런타임 오류가 발생할 것입니다.
지금까지는 빈 트리의 왼쪽 서브트리가 존재하지 않으므로 그곳에 초점을 맞추려고 하지 않을 것이라고 가정했습니다.
그러나 빈 트리의 왼쪽 서브트리로 가는 것은 별로 말이 되지 않으며 지금까지는 편의상 이 문제를 무시해 왔습니다.

또 어떤 트리의 루트에 이미 도착해 빵 부스러기가 없는데도 위로 가려고 하면 어떨까요?
같은 일이 일어날 것입니다.
지퍼를 사용하면 어떤 발걸음이든 마지막이 될 수 있는 것 같습니다(불길한 음악을 틀어 주세요).
다시 말해 어떤 이동이든 성공할 수도 있지만 실패할 수도 있습니다.
떠오르는 것이 있나요?
물론 모나드입니다!
더 구체적으로는 일반 값에 실패 가능성이라는 문맥을 추가하는 `Maybe` 모나드입니다.

따라서 `Maybe` 모나드를 이용해 이동에 실패 가능성이라는 문맥을 추가합시다.
이진 트리 지퍼에서 작동하는 함수들을 모나드 함수로 만들겠습니다.
우선 `goLeft`과 `goRight`의 실패 가능성을 다룹시다.
지금까지 실패할 수 있는 함수의 실패는 항상 결과에 반영되었고 이번에도 다르지 않습니다.
실패 가능성을 추가한 `goLeft`과 `goRight`입니다:

```{.haskell:hs}
goLeft :: Zipper a -> Maybe (Zipper a)
goLeft (Node x l r, bs) = Just (l, LeftCrumb x r:bs)
goLeft (Empty, _) = Nothing

goRight :: Zipper a -> Maybe (Zipper a)
goRight (Node x l r, bs) = Just (r, RightCrumb x l:bs)
goRight (Empty, _) = Nothing
```

좋습니다. 이제 빈 트리에서 왼쪽으로 한 걸음 가려고 하면 `Nothing`을 얻습니다!

```{.haskell:hs}
ghci> goLeft (Empty, [])
Nothing
ghci> goLeft (Node 'A' Empty Empty, [])
Just (Empty,[LeftCrumb 'A' Empty])
```

좋아 보이네요!
위로 올라가는 것은 어떨까요?
이전에는 더 이상 빵 부스러기가 없는데 위로 가려고 할 때 문제가 발생했습니다. 이미 트리의 루트에 있었다는 뜻이죠.
다음은 트리 범위를 벗어나면 오류를 일으키는 `goUp` 함수입니다:

```{.haskell:hs}
goUp :: Zipper a -> Zipper a
goUp (t, LeftCrumb x r:bs) = (Node x t r, bs)
goUp (t, RightCrumb x l:bs) = (Node x l t, bs)
```

이제 실패를 안전하게 처리하도록 수정합시다:

```{.haskell:hs}
goUp :: Zipper a -> Maybe (Zipper a)
goUp (t, LeftCrumb x r:bs) = Just (Node x t r, bs)
goUp (t, RightCrumb x l:bs) = Just (Node x l t, bs)
goUp (_, []) = Nothing
```

빵 부스러기가 있다면 모든 것이 괜찮아 성공적인 새 초점을 반환하지만, 없다면 실패를 반환합니다.

이전에는 이 함수들이 지퍼를 받아 지퍼를 반환했으므로 다음처럼 연결하여 이동할 수 있었습니다:

```{.haskell:hs}
gchi> let newFocus = (freeTree,[]) -: goLeft -: goRight
```

하지만 이제는 `Zipper a` 대신 `Maybe (Zipper a)`를 반환하므로 이처럼 함수를 연결하는 것은 작동하지 않습니다.
모나드 장에서 [dealing with our tightrope walker](a-fistful-of-monads.html#walk-the-line) 때 비슷한 문제를 겪었습니다.
그 역시 한 걸음씩 걸었으며 균형을 잡는 장대 한쪽에 새가 잔뜩 내려앉아 떨어질 수도 있었으므로 각 걸음은 실패할 가능성이 있었습니다.

이제는 우리가 직접 설계한 미로를 걸어야 하는 처지가 되었으니 우리 차례입니다.
다행히 줄타기 곡예사에게서 배운 대로 일반적인 함수 적용 대신 `>>=`을 사용하면 됩니다. 이 연산자는 문맥을 가진 값(우리의 경우 실패 가능성 문맥을 가진 `Maybe (Zipper a)`)을 받아 문맥이 처리되도록 하면서 함수에 전달합니다.
그래서 줄타기 곡예사처럼 우리의 모든 `-:` 연산자를 `>>=`으로 바꿀 것입니다.
좋습니다. 다시 함수를 연결할 수 있습니다!
보세요:

```{.haskell:hs}
ghci> let coolTree = Node 1 Empty (Node 3 Empty Empty)
ghci> return (coolTree,[]) >>= goRight
Just (Node 3 Empty Empty,[RightCrumb 1 Empty])
ghci> return (coolTree,[]) >>= goRight >>= goRight
Just (Empty,[RightCrumb 3 Empty,RightCrumb 1 Empty])
ghci> return (coolTree,[]) >>= goRight >>= goRight >>= goRight
Nothing
```

`return`으로 지퍼를 `Just` 안에 넣은 뒤 `>>=`을 사용해 `goRight` 함수에 전달했습니다.
우선 왼쪽에 빈 서브트리, 오른쪽에 두 빈 서브트리를 가진 노드가 있는 트리를 만들었습니다.
오른쪽으로 한 번 가려고 하면 연산이 의미가 있으므로 성공합니다.
오른쪽으로 두 번 가도 괜찮습니다. 빈 서브트리에 초점을 맞추게 됩니다.
하지만 빈 서브트리의 오른쪽으로 갈 수 없으므로 오른쪽으로 세 번 가는 것은 말이 되지 않고 결과는 `Nothing`입니다.

이제 트리에 우리가 떨어질 때 받아 줄 안전망을 설치했습니다.
와, 이번에는 비유가 정말 잘 맞았네요.

우리 파일 시스템에도 존재하지 않는 파일이나 폴더에 초점을 맞추려고 하는 등 연산이 실패할 수 있는 경우가 많습니다.
연습문제로 `Maybe` 모나드를 사용해 파일 시스템에 실패를 안전하게 처리하는 함수들을 갖춰 보세요.

