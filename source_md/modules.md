---
chapter: 7
title: "모듈"
---

## 모듈 불러오기 {#loading-modules}

![모듈](assets/images/modules/modules.png){.right width=230 height=162}

하스켈의 모듈은 서로 관련된 함수, 타입, 타입 클래스의 모음입니다.
하스켈 프로그램은 모듈들의 모음이며, 메인 모듈이 다른 모듈을 불러와 그 안에 정의된 함수를 이용해 작업을 수행합니다.
코드를 여러 모듈로 나누면 많은 장점이 있습니다.
모듈이 충분히 범용적이라면 내보내는 함수들을 여러 프로그램에서 사용할 수 있습니다.
코드를 서로 지나치게 의존하지 않는 독립적인 모듈로 나누면(이를 느슨한 결합이라고도 합니다) 나중에 재사용할 수 있습니다.
각자 목적을 가진 여러 부분으로 분리하여 코드 작성을 더 쉽게 관리할 수 있습니다.

하스켈 표준 라이브러리는 모듈로 나뉘며, 각각은 관련된 함수와 타입을 포함하고 공통의 목적을 수행합니다.
리스트를 처리하는 모듈, 동시성 프로그래밍을 위한 모듈, 복소수를 다루는 모듈 등이 있습니다.
지금까지 다룬 모든 함수, 타입, 타입 클래스는 기본으로 임포트되는 `Prelude` 모듈에 속했습니다.
이번 장에서는 몇 가지 유용한 모듈과 그 함수들을 살펴봅니다.
먼저 모듈을 임포트하는 방법을 알아봅시다.

하스켈 스크립트에서 모듈을 임포트하는 문법은 `import <module name>`입니다.
함수를 정의하기 전에 해야 하므로 보통 파일 맨 위에서 임포트합니다.
물론 스크립트 하나에서 여러 모듈을 임포트할 수도 있습니다.
각 임포트 문을 별도의 줄에 작성하면 됩니다.
리스트를 다루는 데 유용한 함수들이 있는 `Data.List` 모듈을 임포트하고, 이 모듈이 내보내는 함수를 사용하여 리스트에 서로 다른 원소가 몇 개 있는지 알려 주는 함수를 만들어 봅시다.

```{.haskell:hs}
import Data.List

numUniques :: (Eq a) => [a] -> Int
numUniques = length . nub
```

`import Data.List`을 실행하면 `Data.List`가 내보내는 모든 함수가 전역 이름 공간에서 사용 가능해집니다. 즉 스크립트 어디서든 호출할 수 있습니다.
`nub`은 `Data.List`에 정의된 함수로, 리스트를 받아 중복 원소를 제거합니다.
`length`과 `nub`을 `length . nub`처럼 합성하면 `\xs -> length (nub xs)`과 같은 함수를 얻습니다.

GHCi를 사용할 때에도 모듈의 함수들을 전역 이름 공간에 넣을 수 있습니다.
GHCi에서 `Data.List`이 내보내는 함수들을 호출하려면 다음과 같이 합니다.

```{.haskell:ghci}
ghci> :m + Data.List
```

GHCi에서 여러 모듈의 이름을 불러오려면 `:m +`를 여러 번 실행할 필요 없이 모듈 여러 개를 한꺼번에 불러올 수 있습니다.

```{.haskell:ghci}
ghci> :m + Data.List Data.Map Data.Set
```

그러나 이미 모듈을 임포트하는 스크립트를 불러왔다면 해당 모듈에 접근하기 위해 `:m +`를 사용할 필요는 없습니다.

모듈에서 함수 두어 개만 필요하다면 해당 함수들만 선택적으로 임포트할 수 있습니다.
`Data.List`에서 `nub`과 `sort` 함수만 임포트하려면 다음처럼 합니다.

```{.haskell:hs}
import Data.List (nub, sort)
```

특정 함수 몇 개를 제외하고 모듈의 모든 함수를 임포트할 수도 있습니다.
여러 모듈이 같은 이름의 함수를 내보내서 충돌하는 함수를 제외하고 싶을 때 유용합니다.
이미 `nub`이라는 자체 함수가 있으며 `Data.List`에서 `nub`을 제외한 모든 함수를 임포트하려면 다음과 같이 합니다.

```{.haskell:hs}
import Data.List hiding (nub)
```

이름 충돌을 처리하는 또 다른 방법은 한정 임포트(qualified import)입니다.
키로 값을 조회하기 위한 자료구조를 제공하는 `Data.Map` 모듈은 `Prelude`에 있는 `filter` 또는 `null` 같은 함수와 이름이 같은 함수들을 여럿 내보냅니다.
그래서 `Data.Map`을 임포트하고 `filter`를 호출하면 하스켈은 어떤 함수를 사용할지 알지 못합니다.
다음처럼 해결할 수 있습니다.

```{.haskell:hs}
import qualified Data.Map
```

이렇게 하면 `Data.Map`의 `filter` 함수를 참조할 때 `Data.Map.filter`라고 해야 하지만, 그냥 `filter`라고 쓰면 우리가 잘 아는 일반 `filter`를 가리킵니다.
그러나 이 모듈의 모든 함수 앞에 `Data.Map`을 입력하기는 번거롭습니다.
그래서 한정 임포트의 이름을 더 짧게 바꿀 수 있습니다.

```{.haskell:hs}
import qualified Data.Map as M
```

이제 `Data.Map`의 `filter` 함수를 참조하려면 `M.filter`라고 쓰면 됩니다.

표준 라이브러리의 모듈을 확인하려면 [이 유용한 참조 문서](https://downloads.haskell.org/~ghc/latest/docs/html/libraries/)를 이용하세요.
표준 라이브러리 문서를 둘러보며 모듈과 함수들을 탐색하는 것은 새로운 하스켈 지식을 얻는 좋은 방법입니다.
각 모듈의 하스켈 소스 코드도 볼 수 있습니다.
모듈의 소스 코드를 읽으면 하스켈을 배우고 감각을 익히는 데 도움이 됩니다.

함수를 검색하거나 어디에 정의되었는지 찾으려면 [Hoogle](https://hoogle.haskell.org/)을 사용하세요.
이 훌륭한 하스켈 검색 엔진에서는 이름, 모듈 이름, 심지어 타입 시그니처로도 검색할 수 있습니다.

## Data.List {#data-list}

`Data.List` 모듈은 이름에서 알 수 있듯 리스트에 관한 모듈입니다.
리스트를 다룰 때 매우 유용한 함수들을 제공합니다.
`Prelude` 모듈이 편의상 `Data.List`의 일부 함수를 내보내므로 이미 일부 함수(`map`, `filter` 등)를 만났습니다.
`Data.List`은 `Prelude`과 충돌하는 이름이 `Prelude`이 이미 `Data.List`에서 가져온 것뿐이므로 한정 임포트할 필요가 없습니다.
아직 만나지 못한 함수 몇 가지를 살펴봅시다.

`intersperse`{.label .function}는 원소 하나와 리스트를 받아 리스트의 각 두 원소 사이에 해당 원소를 삽입합니다.
예를 살펴봅시다.

```{.haskell:ghci}
ghci> intersperse '.' "MONKEY"
"M.O.N.K.E.Y"
ghci> intersperse 0 [1,2,3,4,5,6]
[1,0,2,0,3,0,4,0,5,0,6]
```

`intercalate`{.label .function}는 리스트와 리스트들의 리스트를 받습니다.
각 리스트 사이에 첫 번째 리스트를 삽입한 뒤 결과를 평탄화합니다.

```{.haskell:ghci}
ghci> intercalate " " ["hey","there","folks"]
"hey there folks"
ghci> intercalate [0,0,0] [[1,2,3],[4,5,6],[7,8,9]]
[1,2,3,0,0,0,4,5,6,0,0,0,7,8,9]
```

`transpose`{.label .function}는 리스트들의 리스트를 전치합니다.
리스트들의 리스트를 2차원 행렬로 본다면 열이 행으로, 행이 열로 바뀝니다.

```{.haskell:ghci}
ghci> transpose [[1,2,3],[4,5,6],[7,8,9]]
[[1,4,7],[2,5,8],[3,6,9]]
ghci> transpose ["hey","there","folks"]
["htf","eho","yel","rk","es"]
```

다항식 *3x^2^ + 5x + 9*, *10x^3^ + 9*, *8x^3^ + 5x^2^ + x - 1* 을 더하려 한다고 합시다.
하스켈에서 이것들을 `[0,3,5,9]`, `[10,0,0,9]`, `[8,5,1,-1]` 리스트로 표현할 수 있습니다.
이제 더하려면 다음과 같이 하면 됩니다.

```{.haskell:ghci}
ghci> map sum $ transpose [[0,3,5,9],[10,0,0,9],[8,5,1,-1]]
[18,8,6,17]
```

세 리스트를 전치하면 3차항이 첫 번째 행에, 2차항이 두 번째 행에 놓이는 식입니다.
여기에 `sum`을 매핑하면 원하는 결과를 얻습니다.

![장보기 목록](assets/images/modules/legolists.png){.left width=230 height=212}

`foldl'`{.label .function}과 `foldl1'`{.label .function}은 각각 지연 폴드의 엄격한 버전입니다.
아주 큰 리스트에 지연 폴드를 사용하다 보면 스택 오버플로 오류가 종종 발생할 수 있습니다.
폴드의 지연 특성 때문에 접는 과정에서 누산기 값이 실제로 갱신되지 않는 것이 원인입니다.
실제로는 누산기가 결과를 요구받을 때 값을 계산하겠다는 약속을 만드는 셈입니다(이를 썽크(thunk)라고도 합니다).
각 중간 누산기에 이런 일이 일어나고, 썽크가 쌓여 스택이 넘칩니다.
엄격한 폴드(strict fold)는 지연 평가를 피하고 진행하면서 중간값을 실제로 계산하므로 스택에 썽크를 잔뜩 쌓지 않습니다.
지연 폴드에서 스택 오버플로 오류가 발생한다면 엄격한 버전으로 바꿔 보세요.

`concat`{.label .function}은 리스트들의 리스트를 원소들의 리스트로 평탄화합니다.

```{.haskell:ghci}
ghci> concat ["foo","bar","car"]
"foobarcar"
ghci> concat [[3,4,5],[2,3,4],[2,1,1]]
[3,4,5,2,3,4,2,1,1]
```

중첩 수준을 하나만 제거합니다.
따라서 리스트들의 리스트들의 리스트인 `[[[2,3],[3,4,5],[2]],[[2,3],[3,4]]]`을 완전히 평탄화하려면 두 번 연결해야 합니다.

`concatMap`{.label .function}은 먼저 리스트에 함수를 매핑하고 `concat`으로 리스트를 연결하는 것과 같습니다.

```{.haskell:ghci}
ghci> concatMap (replicate 4) [1..3]
[1,1,1,1,2,2,2,2,3,3,3,3]
```

`and`{.label .function}는 불리언 값들의 리스트를 받아 모든 값이 `True`일 때만 `True`를 반환합니다.

```{.haskell:ghci}
ghci> and $ map (>4) [5,6,7,8]
True
ghci> and $ map (==4) [4,4,4,3,4]
False
```

`or`{.label .function}은 `and`와 비슷하지만 리스트의 불리언 값 중 하나라도 `True`이면 `True`를 반환합니다.

```{.haskell:ghci}
ghci> or $ map (==4) [2,3,4,5,6,1]
True
ghci> or $ map (>4) [1,2,3]
False
```

`any`{.label .function}와 `all`{.label .function}은 술어(predicate)를 받아 각각 리스트의 어떤 원소 또는 모든 원소가 술어를 만족하는지 확인합니다.
보통 리스트에 매핑한 뒤 `and`나 `or`을 수행하는 대신 이 두 함수를 사용합니다.

```{.haskell:ghci}
ghci> any (==4) [2,3,5,6,1,4]
True
ghci> all (>4) [6,9,10]
True
ghci> all (`elem` ['A'..'Z']) "HEYGUYSwhatsup"
False
ghci> any (`elem` ['A'..'Z']) "HEYGUYSwhatsup"
True
```

`iterate`{.label .function}는 함수와 시작값을 받습니다.
시작값에 함수를 적용하고, 결과에 다시 같은 함수를 적용하고, 그 결과에 또 적용하는 식으로 진행합니다.
모든 결과를 무한 리스트 형태로 반환합니다.

```{.haskell:ghci}
ghci> take 10 $ iterate (*2) 1
[1,2,4,8,16,32,64,128,256,512]
ghci> take 3 $ iterate (++ "haha") "haha"
["haha","hahahaha","hahahahahaha"]
```

`splitAt`{.label .function}는 숫자와 리스트를 받습니다.
그 수만큼의 원소를 기준으로 리스트를 나누고 결과인 두 리스트를 튜플로 반환합니다.

```{.haskell:ghci}
ghci> splitAt 3 "heyman"
("hey","man")
ghci> splitAt 100 "heyman"
("heyman","")
ghci> splitAt (-3) "heyman"
("","heyman")
ghci> let (a,b) = splitAt 3 "foobar" in b ++ a
"barfoo"
```

`takeWhile`{.label .function}은 매우 유용한 작은 함수입니다.
술어가 참인 동안 리스트에서 원소를 취하고 술어를 만족하지 않는 원소를 만나면 그 지점에서 잘라 냅니다.
이것은 아주 유용합니다.

```{.haskell:ghci}
ghci> takeWhile (>3) [6,5,4,3,2,1,2,3,4,5,4,3,2,1]
[6,5,4]
ghci> takeWhile (/=' ') "This is a sentence"
"This"
```

10,000 미만인 모든 세제곱의 합을 알고 싶다고 합시다.
`(^3)`을 `[1..]`에 매핑한 뒤 필터를 적용하고 합을 구할 수는 없습니다. 무한 리스트의 필터링이 끝나지 않기 때문입니다.
우리는 원소가 모두 오름차순임을 알지만 하스켈은 알지 못합니다.
따라서 다음과 같이 할 수 있습니다.

```{.haskell:ghci}
ghci> sum $ takeWhile (<10000) $ map (^3) [1..]
53361
```

무한 리스트에 `(^3)`을 적용하고 10,000을 넘는 원소를 만나면 리스트를 잘라 냅니다.
이제 쉽게 합을 구할 수 있습니다.

`dropWhile`{.label .function}도 비슷하지만 술어가 참인 동안 원소를 모두 버립니다.
술어가 `False`로 평가되면 나머지 리스트를 반환합니다.
무척 유용하고 사랑스러운 함수입니다!

```{.haskell:ghci}
ghci> dropWhile (/=' ') "This is a sentence"
" is a sentence"
ghci> dropWhile (<3) [1,2,2,2,3,4,5,4,3,2,1]
[3,4,5,4,3,2,1]
```

날짜별 주식의 가치를 나타내는 리스트가 주어졌다고 합시다.
리스트는 첫 원소가 주가, 두 번째가 연도, 세 번째가 월, 네 번째가 일인 튜플로 이루어져 있습니다.
주가가 처음으로 천 달러를 초과한 날짜를 알고 싶습니다!

```{.haskell:ghci}
ghci> let stock = [(994.4,2008,9,1),(995.2,2008,9,2),(999.2,2008,9,3),(1001.4,2008,9,4),(998.3,2008,9,5)]
ghci> head (dropWhile (\(val,y,m,d) -> val < 1000) stock)
(1001.4,2008,9,4)
```

`span`{.label .function}은 `takeWhile`와 비슷하되 리스트 두 개의 쌍을 반환합니다.
첫 리스트는 같은 술어와 리스트로 `takeWhile`를 호출했을 때 얻을 모든 원소를 포함합니다.
두 번째 리스트에는 버려졌을 부분이 들어 있습니다.

```{.haskell:ghci}
ghci> let (fw, rest) = span (/=' ') "This is a sentence" in "First word: " ++ fw ++ ", the rest:" ++ rest
"First word: This, the rest: is a sentence"
```

`span`은 술어가 참인 동안 리스트를 나누지만, `break`{.label .function}는 술어가 처음 참이 되는 지점에서 나눕니다.
`break p`은 `span (not . p)`와 같습니다.

```{.haskell:ghci}
ghci> break (==4) [1,2,3,4,5,6,7]
([1,2,3],[4,5,6,7])
ghci> span (/=4) [1,2,3,4,5,6,7]
([1,2,3],[4,5,6,7])
```

`break`를 사용할 때 결과의 두 번째 리스트는 술어를 만족하는 첫 원소에서 시작합니다.

`sort`{.label .function}는 리스트를 정렬합니다.
리스트 원소의 타입은 `Ord` 타입 클래스에 속해야 합니다. 원소를 어떤 순서로 배열할 수 없다면 정렬할 수 없기 때문입니다.

```{.haskell:ghci}
ghci> sort [8,5,3,2,1,6,4,2]
[1,2,2,3,4,5,6,8]
ghci> sort "This will be sorted soon"
"    Tbdeehiillnooorssstw"
```

`group`{.label .function}은 리스트를 받아 인접한 원소가 같다면 하위 리스트로 묶어 줍니다.

```{.haskell:ghci}
ghci> group [1,1,1,1,2,2,2,2,3,3,2,2,2,5,6,7]
[[1,1,1,1],[2,2,2,2],[3,3],[2,2,2],[5],[6],[7]]
```

리스트를 그룹화하기 전에 정렬하면 리스트에서 각 원소가 몇 번 등장하는지 알아낼 수 있습니다.

```{.haskell:ghci}
ghci> map (\l@(x:xs) -> (x,length l)) . group . sort $ [1,1,1,1,2,2,2,2,3,3,2,2,2,5,6,7]
[(1,4),(2,7),(3,2),(5,1),(6,1),(7,1)]
```

`inits`{.label .function}와 `tails`{.label .function}는 `init`와 `tail`과 비슷하지만 아무것도 남지 않을 때까지 리스트에 재귀적으로 적용합니다.
살펴봅시다.

```{.haskell:ghci}
ghci> inits "w00t"
["","w","w0","w00","w00t"]
ghci> tails "w00t"
["w00t","00t","0t","t",""]
ghci> let w = "w00t" in zip (inits w) (tails w)
[("","w00t"),("w","00t"),("w0","0t"),("w00","t"),("w00t","")]
```

폴드를 이용하여 리스트에서 하위 리스트를 찾는 기능을 구현해 봅시다.

```{.haskell:hs}
search :: (Eq a) => [a] -> [a] -> Bool
search needle haystack =
    let nlen = length needle
    in  foldl (\acc x -> if take nlen x == needle then True else acc) False (tails haystack)
```

먼저 검색 대상 리스트를 전달해 `tails`를 호출합니다.
그런 다음 각 꼬리 리스트를 순회하며 찾는 값으로 시작하는지 확인합니다.

이렇게 하면 실제로 `isInfixOf`{.label .function}처럼 동작하는 함수를 만든 것입니다.
`isInfixOf`는 리스트 안에서 하위 리스트를 검색하고 찾으려는 하위 리스트가 대상 리스트 어딘가에 있으면 `True`를 반환합니다.

```{.haskell:ghci}
ghci> "cat" `isInfixOf` "im a cat burglar"
True
ghci> "Cat" `isInfixOf` "im a cat burglar"
False
ghci> "cats" `isInfixOf` "im a cat burglar"
False
```

`isPrefixOf`{.label .function}와 `isSuffixOf`{.label .function}는 각각 리스트의 시작과 끝에서 하위 리스트를 찾습니다.

```{.haskell:ghci}
ghci> "hey" `isPrefixOf` "hey there!"
True
ghci> "hey" `isPrefixOf` "oh hey there!"
False
ghci> "there!" `isSuffixOf` "oh hey there!"
True
ghci> "there!" `isSuffixOf` "oh hey there"
False
```

`elem`{.label .function}과 `notElem`{.label .function}은 원소가 리스트에 있는지 또는 없는지 확인합니다.

`partition`{.label .function}은 리스트와 술어를 받아 리스트 두 개의 쌍을 반환합니다.
첫 번째 리스트는 술어를 만족하는 모든 원소를, 두 번째는 만족하지 않는 모든 원소를 포함합니다.

```{.haskell:ghci}
ghci> partition (`elem` ['A'..'Z']) "BOBsidneyMORGANeddy"
("BOBMORGAN","sidneyeddy")
ghci> partition (>3) [1,3,5,6,3,2,1,0,3,7]
([5,6,7],[1,3,3,2,1,0,3])
```

이것이 `span`이나 `break`와 어떻게 다른지 이해하는 것이 중요합니다.

```{.haskell:ghci}
ghci> span (`elem` ['A'..'Z']) "BOBsidneyMORGANeddy"
("BOB","sidneyMORGANeddy")
```

`span`과 `break`는 각각 술어를 만족하지 않거나 만족하는 첫 원소를 만나면 끝나지만, `partition`은 전체 리스트를 순회하며 술어에 따라 분리합니다.

`find`{.label .function}는 리스트와 술어를 받아 술어를 만족하는 첫 번째 원소를 반환합니다.
하지만 그 원소를 `Maybe` 값으로 감싸 반환합니다.
다음 장에서 대수적 자료형을 더 깊이 다루겠지만, 지금은 `Maybe` 값이 `Just something` 또는 `Nothing`일 수 있다는 점만 알면 됩니다.
리스트가 빈 리스트이거나 몇 개의 원소를 가진 리스트인 것처럼 `Maybe` 값은 원소가 없거나 하나 있을 수 있습니다.
정수 리스트의 타입이 `[Int]`인 것처럼 정수가 있을 수도 있는 값의 타입은 `Maybe Int`입니다.
자, `find` 함수를 사용해 봅시다.

```{.haskell:ghci}
ghci> find (>4) [1,2,3,4,5,6]
Just 5
ghci> find (>9) [1,2,3,4,5,6]
Nothing
ghci> :t find
find :: (a -> Bool) -> [a] -> Maybe a
```

`find`의 타입을 보세요.
결과는 `Maybe a`입니다.
`[a]` 같은 타입과 비슷하지만 `Maybe` 타입의 값은 원소가 없거나 하나만 있을 수 있고, 리스트에는 원소가 없거나 하나 또는 여러 개가 있을 수 있습니다.

주가가 처음 1000달러를 넘은 시점을 찾았던 것을 기억하세요.
우리는 `head (dropWhile (\(val,y,m,d) -> val < 1000) stock)`을 사용했습니다.
`head`가 안전하지 않다는 점을 기억하세요.
주가가 한 번도 1000달러를 넘지 않았다면 어떻게 될까요?
`dropWhile`를 적용한 결과는 빈 리스트이며, 빈 리스트의 첫 원소를 얻으려 하면 오류가 발생합니다.
그러나 `find (\(val,y,m,d) -> val > 1000) stock`로 다시 쓰면 훨씬 안전합니다.
주가가 1000달러를 넘지 않았다면(즉 술어를 만족한 원소가 없었다면) `Nothing`을 얻습니다.
하지만 리스트에 유효한 답이 있다면 예를 들어 `Just (1001.4,2008,9,4)`을 얻습니다.

`elemIndex`{.label .function}는 `elem`과 비슷하지만 불리언 값을 반환하지 않습니다.
찾는 원소가 있다면 그 인덱스를 반환합니다.
해당 원소가 리스트에 없으면 `Nothing`을 반환합니다.

```{.haskell:ghci}
ghci> :t elemIndex
elemIndex :: (Eq a) => a -> [a] -> Maybe Int
ghci> 4 `elemIndex` [1,2,3,4,5,6]
Just 3
ghci> 10 `elemIndex` [1,2,3,4,5,6]
Nothing
```

`elemIndices`{.label .function}는 `elemIndex`과 비슷하지만 찾는 원소가 리스트에 여러 번 등장할 수 있으므로 인덱스들의 리스트를 반환합니다.
인덱스를 리스트로 표현하므로 `Maybe` 타입이 필요하지 않습니다. 실패는 `Nothing`과 거의 같은 의미인 빈 리스트로 표현할 수 있기 때문입니다.

```{.haskell:ghci}
ghci> ' ' `elemIndices` "Where are the spaces?"
[5,9,13]
```

`findIndex`{.label .function}는 find와 비슷하지만, 술어를 만족하는 첫 원소의 인덱스를 Maybe 값으로 반환합니다. 그런 원소가 없으면 Nothing을 반환합니다.
`findIndices`{.label .function}는 술어를 만족하는 모든 원소의 인덱스를 리스트로 반환합니다.

```{.haskell:ghci}
ghci> findIndex (==4) [5,3,2,1,6,4]
Just 5
ghci> findIndex (==7) [5,3,2,1,6,4]
Nothing
ghci> findIndices (`elem` ['A'..'Z']) "Where Are The Caps?"
[0,6,10,14]
```

이미 `zip`과 `zipWith`를 다루었습니다.
두 리스트를 튜플 또는 이항 함수(두 매개변수를 받는 함수)로 결합한다고 했습니다.
그런데 리스트 세 개를 결합하려면 어떻게 할까요?
또는 세 매개변수를 받는 함수로 세 리스트를 결합하려면요?
이를 위해 `zip3`{.label .function}, `zip4`{.label .function} 등과 `zipWith3`{.label .function}, `zipWith4`{.label .function} 등이 있습니다.
이 변형들은 7개까지 제공됩니다.
임시방편처럼 보일 수도 있지만 8개의 리스트를 결합할 일이 많지 않으므로 꽤 잘 작동합니다.
무한히 많은 리스트를 결합하는 아주 영리한 방법도 있지만 아직 다루기에는 이릅니다.

```{.haskell:ghci}
ghci> zipWith3 (\x y z -> x + y + z) [1,2,3] [4,5,2,2] [2,2,3]
[7,9,8]
ghci> zip4 [2,3,3] [2,2,2] [5,5,3] [2,2,2]
[(2,2,5,2),(3,2,5,2),(3,2,3,2)]
```

일반적인 결합과 마찬가지로 가장 짧은 리스트보다 긴 리스트들은 그 길이에 맞게 잘립니다.

`lines`{.label .function}는 파일이나 어딘가에서 가져온 입력을 처리할 때 유용합니다.
문자열을 받아 각 줄을 리스트의 개별 원소로 반환합니다.

```{.haskell:ghci}
ghci> lines "first line\nsecond line\nthird line"
["first line","second line","third line"]
```

`'\n'`는 유닉스 줄바꿈 문자입니다.
하스켈의 문자열과 문자에서 역슬래시는 특별한 의미를 가집니다.

`unlines`{.label .function}는 `lines`의 역함수입니다.
문자열 리스트를 받아 `'\n'`를 사용해 연결합니다.

```{.haskell:ghci}
ghci> unlines ["first line", "second line", "third line"]
"first line\nsecond line\nthird line\n"
```

`words`{.label .function}와 `unwords`{.label .function}는 텍스트 한 줄을 단어들로 나누거나 단어 리스트를 텍스트로 연결하는 함수입니다.
아주 유용합니다.

```{.haskell:ghci}
ghci> words "hey these are the words in this sentence"
["hey","these","are","the","words","in","this","sentence"]
ghci> words "hey these           are    the words in this\nsentence"
["hey","these","are","the","words","in","this","sentence"]
ghci> unwords ["hey","there","mate"]
"hey there mate"
```

이미 `nub`{.label .function}을 언급했습니다.
리스트를 받아 중복 원소를 제거하고 모든 원소가 유일한 눈송이처럼 서로 다른 리스트를 반환합니다!
이 함수의 이름은 다소 이상합니다.
'nub'는 작은 덩어리 또는 무언가의 핵심 부분이라는 뜻입니다.
개인적으로는 옛날 사람들이 쓰는 말 대신 실제로 자주 쓰는 단어를 함수 이름에 사용하면 좋겠습니다.

```{.haskell:ghci}
ghci> nub [1,2,3,4,3,2,1,2,3,4,3,2,1]
[1,2,3,4]
ghci> nub "Lots of words and stuff"
"Lots fwrdanu"
```

`delete`{.label .function}는 원소와 리스트를 받아 리스트에서 그 원소가 처음 등장하는 부분을 삭제합니다.

```{.haskell:ghci}
ghci> delete 'h' "hey there ghang!"
"ey there ghang!"
ghci> delete 'h' . delete 'h' $ "hey there ghang!"
"ey tere ghang!"
ghci> delete 'h' . delete 'h' . delete 'h' $ "hey there ghang!"
"ey tere gang!"
```

`\\`{.label .function}는 리스트 차집합 함수입니다.
기본적으로 집합의 차집합처럼 동작합니다.
오른쪽 리스트의 각 원소에 대해 왼쪽 리스트에서 일치하는 원소 하나를 제거합니다.

```{.haskell:ghci}
ghci> [1..10] \\ [2,5,9]
[1,3,4,6,7,8,10]
ghci> "Im a big baby" \\ "big"
"Im a  baby"
```

`[1..10] \\ [2,5,9]`은 `delete 2 . delete 5 . delete 9 $ [1..10]`와 같습니다.

`union`{.label .function}도 집합 함수처럼 동작합니다.
두 리스트의 합집합을 반환합니다.
두 번째 리스트의 각 원소를 순회하며 첫 번째 리스트에 아직 없는 원소를 뒤에 붙입니다.
단, 두 번째 리스트의 중복 원소는 제거된다는 점에 주의하세요!

```{.haskell:ghci}
ghci> "hey man" `union` "man what's up"
"hey manwt'sup"
ghci> [1..7] `union` [5..10]
[1,2,3,4,5,6,7,8,9,10]
```

`intersect`{.label .function}는 집합의 교집합처럼 동작합니다.
두 리스트 모두에 있는 원소만 반환합니다.

```{.haskell:ghci}
ghci> [1..7] `intersect` [5..10]
[5,6,7]
```

`insert`{.label .function}는 원소 하나와 정렬할 수 있는 원소들의 리스트를 받아 다음 원소보다 작거나 같은 위치 중 알맞은 마지막 위치에 삽입합니다.
즉 `insert`는 리스트 처음에서 시작하여 삽입할 원소와 같거나 더 큰 원소를 찾을 때까지 진행하고, 그 원소 바로 앞에 삽입합니다.

```{.haskell:ghci}
ghci> insert 4 [3,5,1,2,8,2]
[3,4,5,1,2,8,2]
ghci> insert 4 [1,3,4,4,1]
[1,3,4,4,4,1]
```

첫 번째 예제에서는 `4`가 `3` 바로 뒤, `5` 앞에 삽입되고 두 번째 예제에서는 `3`과 `4` 사이에 삽입됩니다.

`insert`를 사용해 정렬된 리스트에 삽입하면 결과 리스트도 정렬된 상태를 유지합니다.

```{.haskell:ghci}
ghci> insert 4 [1,2,3,5,6,7]
[1,2,3,4,5,6,7]
ghci> insert 'g' $ ['a'..'f'] ++ ['h'..'z']
"abcdefghijklmnopqrstuvwxyz"
ghci> insert 3 [1,2,4,3,2,1]
[1,2,3,4,3,2,1]
```

`length`, `take`, `drop`, `splitAt`, `!!`, `replicate`의 공통점은 매개변수 중 하나로 `Int`를 받거나 `Int`를 반환한다는 것입니다. 함수에 따라 `Integral` 또는 `Num` 타입 클래스에 속하는 모든 타입을 받을 수 있었다면 더 일반적이고 사용하기 편했을 것입니다.
역사적인 이유로 그렇게 되었습니다.
그러나 이를 수정하면 기존 코드가 많이 깨질 수 있습니다.
그래서 `Data.List`에는 더 일반적인 대응 함수 `genericLength`{.label .function}, `genericTake`{.label .function}, `genericDrop`{.label .function}, `genericSplitAt`{.label .function}, `genericIndex`{.label .function}, `genericReplicate`{.label .function}가 있습니다.
예를 들어 `length`의 타입 시그니처는 `length :: [a] -> Int`입니다.
`let xs = [1..6] in sum xs / length xs`으로 숫자 리스트의 평균을 구하려 하면 `/`를 `Int`와 함께 사용할 수 없어서 타입 오류가 발생합니다.
반면 `genericLength`의 타입 시그니처는 `genericLength :: (Num a) => [b] -> a`입니다.
`Num`는 부동소수점 수처럼 동작할 수 있으므로 `let xs = [1..6] in sum xs / genericLength xs`으로 평균을 구하면 잘 동작합니다.

`nub`, `delete`, `union`, `intersect`, `group` 함수에는 각각 더 일반적인 대응 함수인 `nubBy`{.label .function}, `deleteBy`{.label .function}, `unionBy`{.label .function}, `intersectBy`{.label .function}, `groupBy`{.label .function}가 있습니다.
차이는 앞의 함수들이 `==`를 사용해 동등성을 검사하는 반면 *By* 함수들은 동등성 검사 함수도 받아 이를 사용해 비교한다는 것입니다.
`group`은 `groupBy (==)`과 같습니다.

예를 들어 초 단위로 어떤 함수의 값을 나타내는 리스트가 있다고 합시다.
값이 0 미만일 때와 그 이상일 때를 기준으로 하위 리스트로 나누고 싶습니다.
일반적인 `group`을 사용하면 인접한 동일 값만 그룹화합니다.
하지만 우리는 음수인지 아닌지에 따라 묶고 싶습니다.
이때 `groupBy`를 사용합니다!
*By* 함수에 전달되는 동등성 함수는 같은 타입의 원소 두 개를 받아 자체 기준으로 같다고 판단하면 `True`를 반환해야 합니다.

```{.haskell:ghci}
ghci> let values = [-4.3, -2.4, -1.2, 0.4, 2.3, 5.9, 10.5, 29.1, 5.3, -2.4, -14.5, 2.9, 2.3]
ghci> groupBy (\x y -> (x > 0) == (y > 0)) values
[[-4.3,-2.4,-1.2],[0.4,2.3,5.9,10.5,29.1,5.3],[-2.4,-14.5],[2.9,2.3]]
```

이 결과에서 어떤 구간이 양수이고 어떤 구간이 음수인지 명확히 볼 수 있습니다.
동등성 함수는 두 원소를 받아 둘 다 음수이거나 둘 다 양수인 경우에만 `True`를 반환합니다.
이 동등성 함수는 `\x y -> (x > 0) && (y > 0) || (x <= 0) && (y <= 0)`로도 쓸 수 있지만 첫 번째 방식이 더 읽기 쉽다고 생각합니다.
*By* 함수의 동등성 함수를 더욱 명확하게 작성하려면 `Data.Function`에서 `on`{.label .function} 함수를 임포트하면 됩니다.
`on`는 다음처럼 정의됩니다.

```{.haskell:ghci}
on :: (b -> b -> c) -> (a -> b) -> a -> a -> c
f `on` g = \x y -> f (g x) (g y)
```

그러므로 ``(==) `on` (> 0)``은 `\x y -> (x > 0) == (y > 0)`와 같은 동등성 함수를 반환합니다.
`on`은 *By* 함수와 함께 많이 사용됩니다. 다음과 같이 할 수 있기 때문입니다.

```{.haskell:ghci}
ghci> groupBy ((==) `on` (> 0)) values
[[-4.3,-2.4,-1.2],[0.4,2.3,5.9,10.5,29.1,5.3],[-2.4,-14.5],[2.9,2.3]]
```

정말 읽기 쉽습니다!
소리 내어 읽어 보세요. 원소가 0보다 큰지 여부의 동등성에 따라 묶어라.

마찬가지로 `sort`, `insert`, `maximum`, `minimum`에도 더 일반적인 대응 함수가 있습니다.
`groupBy`와 같은 함수는 두 원소가 언제 같은지 결정하는 함수를 받습니다.
`sortBy`{.label .function}, `insertBy`{.label .function}, `maximumBy`{.label .function}, `minimumBy`{.label .function}는 한 원소가 다른 원소보다 큰지, 작은지, 같은지 결정하는 함수를 받습니다.
`sortBy`의 타입 시그니처는 `sortBy :: (a -> a -> Ordering) -> [a] -> [a]`입니다.
앞서 본 내용을 기억한다면 `Ordering` 타입의 값은 `LT`, `EQ`, `GT` 중 하나가 될 수 있습니다.
`sort`은 `sortBy compare`과 같습니다. compare는 `Ord` 타입 클래스에 속하는 타입의 두 원소를 받아 그 순서 관계를 반환하기 때문입니다.

리스트는 비교할 수 있지만 사전식으로 비교됩니다.
리스트들의 리스트가 있고 내부 리스트의 내용이 아닌 길이를 기준으로 정렬하고 싶다면 어떻게 할까요?
아마 예상했겠지만 `sortBy` 함수를 사용합니다.

```{.haskell:ghci}
ghci> let xs = [[5,4,5,4,4],[1,2,3],[3,5,4,3],[],[2],[2,2]]
ghci> sortBy (compare `on` length) xs
[[],[2],[2,2],[1,2,3],[3,5,4,3],[5,4,5,4,4]]
```

멋집니다!
``compare `on` length`` ... 거의 진짜 영어처럼 읽히네요!
여기서 `on`이 정확히 어떻게 동작하는지 확실하지 않다면, ``compare `on` length``은 ``\x y -> length x `compare` length y``와 같다는 점을 기억하세요.
동등성 함수를 받는 *By* 함수를 다룰 때는 보통 ``(==) `on` something``를 사용하고 순서 함수가 필요한 *By* 함수에는 보통 ``compare `on` something``을 사용합니다.

## Data.Char {#data-char}

![레고 문자](assets/images/modules/legochar.png){.right width=230 height=323}

`Data.Char` 모듈은 이름이 암시하는 작업을 합니다.
문자를 다루는 함수들을 내보냅니다.
문자열은 단지 문자의 리스트이므로 문자열을 필터링하거나 매핑할 때도 유용합니다.

`Data.Char`는 문자에 대한 술어들을 여럿 내보냅니다.
즉 문자를 받아 문자에 관한 어떤 조건이 참인지 거짓인지 알려 주는 함수입니다.
다음과 같습니다.

`isControl`{.label .function}는 문자가 제어 문자인지 확인합니다.

`isSpace`{.label .function}는 문자가 공백 문자인지 확인합니다.
공백, 탭 문자, 줄바꿈 등이 포함됩니다.

`isLower`{.label .function}는 문자가 소문자인지 확인합니다.

`isUpper`{.label .function}는 문자가 대문자인지 확인합니다.

`isAlpha`{.label .function}는 문자가 글자인지 확인합니다.

`isAlphaNum`{.label .function}는 문자가 글자 또는 숫자인지 확인합니다.

`isPrint`{.label .function}는 문자가 출력 가능한지 확인합니다.
예를 들어 제어 문자는 출력할 수 없습니다.

`isDigit`{.label .function}는 문자가 숫자(십진 숫자)인지 확인합니다.

`isOctDigit`{.label .function}는 문자가 8진 숫자인지 확인합니다.

`isHexDigit`{.label .function}는 문자가 16진 숫자인지 확인합니다.

`isLetter`{.label .function}는 문자가 글자인지 확인합니다.

`isMark`{.label .function}는 유니코드 결합 기호 문자인지 확인합니다.
그 문자들은 앞선 글자와 결합하여 악센트가 붙은 글자를 만듭니다.
프랑스어를 쓰는 경우 활용하세요.

`isNumber`{.label .function}는 문자가 수를 나타내는지 확인합니다.

`isPunctuation`{.label .function}는 문자가 문장 부호인지 확인합니다.

`isSymbol`{.label .function}는 문자가 특별한 수학 기호 또는 통화 기호인지 확인합니다.

`isSeparator`{.label .function}는 유니코드 공백과 구분자를 검사합니다.

`isAscii`{.label .function}는 문자가 유니코드 문자 집합의 처음 128개 문자에 속하는지 확인합니다.

`isLatin1`{.label .function}는 문자가 유니코드 처음 256개 문자에 속하는지 확인합니다.

`isAsciiUpper`{.label .function}는 문자가 ASCII이면서 대문자인지 확인합니다.

`isAsciiLower`{.label .function}는 문자가 ASCII이면서 소문자인지 확인합니다.

이 모든 술어의 타입 시그니처는 `Char -> Bool`입니다.
대부분 문자열을 필터링하는 등의 작업에 사용합니다.
예를 들어 영숫자로만 이루어진 사용자 이름을 받는 프로그램을 만든다고 합시다.
`Data.List`의 `all` 함수와 `Data.Char`의 술어를 조합해 사용자 이름이 적절한지 판단할 수 있습니다.

```{.haskell:ghci}
ghci> all isAlphaNum "bobby283"
True
ghci> all isAlphaNum "eddy the fish!"
False
```

멋지죠.
기억이 나지 않는다면 `all`은 술어와 리스트를 받아 리스트의 모든 원소에 대해 술어가 참일 때만 `True`를 반환합니다.

`isSpace`를 이용해 `Data.List`의 `words` 함수를 흉내 낼 수도 있습니다.

```{.haskell:ghci}
ghci> words "hey folks its me"
["hey","folks","its","me"]
ghci> groupBy ((==) `on` isSpace) "hey folks its me"
["hey"," ","folks"," ","its"," ","me"]
ghci>
```

음, `words`와 비슷한 작업을 하지만 공백만으로 이루어진 원소들이 남습니다.
어떻게 하면 좋을까요?
알겠습니다. 필터링해 버립시다.

```{.haskell:ghci}
ghci> filter (not . any isSpace) . groupBy ((==) `on` isSpace) $ "hey folks its me"
["hey","folks","its","me"]
```

아하.

`Data.Char`는 `Ordering`과 비슷한 자료형도 내보냅니다.
`Ordering` 타입은 `LT`, `EQ` 또는 `GT` 값을 가질 수 있습니다.
일종의 열거형입니다.
두 원소를 비교할 때 생길 수 있는 몇 가지 결과를 나타냅니다.
`GeneralCategory` 타입도 열거형입니다.
문자가 속할 수 있는 몇 가지 범주를 제공합니다.
문자의 일반 범주를 얻는 주된 함수는 `generalCategory`입니다.
타입은 `generalCategory :: Char -> GeneralCategory`입니다.
범주가 약 31개이므로 모두 나열하지는 않고 함수를 사용해 봅시다.

```{.haskell:ghci}
ghci> generalCategory ' '
Space
ghci> generalCategory 'A'
UppercaseLetter
ghci> generalCategory 'a'
LowercaseLetter
ghci> generalCategory '.'
OtherPunctuation
ghci> generalCategory '9'
DecimalNumber
ghci> map generalCategory " \t\nA9?|"
[Space,Control,Control,UppercaseLetter,DecimalNumber,OtherPunctuation,MathSymbol]
```

`GeneralCategory` 타입은 `Eq` 타입 클래스에 속하므로 `generalCategory c == Space` 같은 것도 검사할 수 있습니다.

`toUpper`{.label .function}는 문자를 대문자로 변환합니다.
공백, 숫자 등은 변하지 않습니다.

`toLower`{.label .function}는 문자를 소문자로 변환합니다.

`toTitle`{.label .function}는 문자를 제목 표기 형태(title case)로 변환합니다.
대부분의 문자는 제목 표기 형태가 대문자와 같습니다.

`digitToInt`{.label .function}는 문자를 `Int`로 변환합니다.
성공하려면 문자가 `'0'..'9'`, `'a'..'f'` 또는 `'A'..'F'` 범위에 속해야 합니다.

```{.haskell:ghci}
ghci> map digitToInt "34538"
[3,4,5,3,8]
ghci> map digitToInt "FF85AB"
[15,15,8,5,10,11]
```

`intToDigit`{.label .function}는 `digitToInt`의 역함수입니다.
`0..15` 범위의 `Int`를 받아 소문자 형태의 문자로 변환합니다.

```{.haskell:ghci}
ghci> intToDigit 15
'f'
ghci> intToDigit 5
'5'
```

`ord`{.label .function}와 `chr` 함수는 문자를 대응하는 숫자로 또는 그 역으로 변환합니다.

```{.haskell:ghci}
ghci> ord 'a'
97
ghci> chr 97
'a'
ghci> map ord "abcdefgh"
[97,98,99,100,101,102,103,104]
```

두 문자의 `ord` 값의 차이는 유니코드 표에서 두 문자가 얼마나 떨어져 있는지와 같습니다.

카이사르 암호는 메시지의 각 문자를 알파벳에서 일정한 위치만큼 이동하여 메시지를 암호화하는 원시적인 방법입니다.
알파벳에만 범위를 제한하지 않고 우리만의 카이사르 암호를 쉽게 만들 수 있습니다.

```{.haskell:hs}
encode :: Int -> String -> String
encode shift msg =
    let ords = map ord msg
        shifted = map (+ shift) ords
    in  map chr shifted
```

여기서는 먼저 문자열을 숫자 리스트로 변환합니다.
그다음 각 숫자에 이동량을 더하고 숫자 리스트를 다시 문자로 변환합니다.
함수 합성의 고수라면 이 함수의 본문을 `map (chr . (+ shift) . ord) msg`로 작성할 수 있습니다.
몇 가지 메시지를 암호화해 봅시다.

```{.haskell:ghci}
ghci> encode 3 "Heeeeey"
"Khhhhh|"
ghci> encode 4 "Heeeeey"
"Liiiii}"
ghci> encode 1 "abcd"
"bcde"
ghci> encode 5 "Marry Christmas! Ho ho ho!"
"Rfww~%Hmwnxyrfx&%Mt%mt%mt&"
```

잘 암호화되었습니다.
메시지를 복호화하는 것은 기본적으로 처음 이동했던 만큼 반대로 이동하는 것입니다.

```{.haskell:hs}
decode :: Int -> String -> String
decode shift msg = encode (negate shift) msg
```

```{.haskell:ghci}
ghci> encode 3 "Im a little teapot"
"Lp#d#olwwoh#whdsrw"
ghci> decode 3 "Lp#d#olwwoh#whdsrw"
"Im a little teapot"
ghci> decode 5 . encode 5 $ "This is a sentence"
"This is a sentence"
```

## Data.Map {#data-map}

연관 리스트(딕셔너리라고도 합니다)는 순서가 중요하지 않은 키-값 쌍을 저장하는 리스트입니다.
예를 들어 전화번호를 값으로, 사람의 이름을 키로 하여 연관 리스트에 전화번호를 저장할 수 있습니다.
저장 순서는 중요하지 않고 해당 사람의 올바른 전화번호를 얻기만 하면 됩니다.

하스켈에서 연관 리스트를 표현하는 가장 명백한 방법은 쌍들의 리스트를 사용하는 것입니다.
쌍의 첫 번째 성분은 키, 두 번째 성분은 값입니다.
다음은 전화번호를 담은 연관 리스트의 예입니다.

```{.haskell:hs}
phoneBook =
    [("amelia","555-2938")
    ,("freya","452-2928")
    ,("isabella","493-2928")
    ,("neil","205-2928")
    ,("roald","939-8282")
    ,("tenzing","853-2492")
    ]
```

들여쓰기가 이상해 보이지만 이것은 단지 문자열 쌍들의 리스트입니다.
연관 리스트를 다룰 때 가장 흔한 작업은 키로 값을 조회하는 것입니다.
키가 주어지면 값을 조회하는 함수를 만들어 봅시다.

```{.haskell:hs}
findKey :: (Eq k) => k -> [(k,v)] -> v
findKey key xs = snd . head . filter (\(k,v) -> key == k) $ xs
```

아주 간단합니다.
함수는 키와 리스트를 받아 키가 일치하는 항목만 남도록 필터링하고 첫 번째 일치하는 키-값 쌍을 가져와 값을 반환합니다.
하지만 찾는 키가 연관 리스트에 없다면 어떻게 될까요?
음.
여기서 키가 연관 리스트에 없으면 빈 리스트의 첫 원소를 얻으려 하므로 실행 시간 오류가 발생합니다.
프로그램이 이렇게 쉽게 중단되지 않도록 `Maybe` 자료형을 사용합시다.
키를 찾지 못하면 `Nothing`을 반환합니다.
찾으면 `Just something`을 반환하며, something은 해당 키에 대응하는 값입니다.

```{.haskell:hs}
findKey :: (Eq k) => k -> [(k,v)] -> Maybe v
findKey key [] = Nothing
findKey key ((k,v):xs) = if key == k
                            then Just v
                            else findKey key xs
```

타입 선언을 보세요.
동등성을 검사할 수 있는 키와 연관 리스트를 받아 값이 있을 수도 있는 결과를 만들어 냅니다.
적절해 보입니다.

이것은 리스트를 다루는 교과서적인 재귀 함수입니다.
종료 조건, 리스트를 머리와 꼬리로 분해하는 과정, 재귀 호출이 모두 있습니다.
고전적인 폴드 패턴이므로 폴드로 어떻게 구현할지 살펴봅시다.

```{.haskell:hs}
findKey :: (Eq k) => k -> [(k,v)] -> Maybe v
findKey key = foldr (\(k,v) acc -> if key == k then Just v else acc) Nothing
```

::: {.hintbox}
**참고:** 이러한 표준 리스트 재귀 패턴에서는 명시적으로 재귀를 작성하기보다 폴드를 쓰는 것이 보통 더 좋습니다. 읽고 알아보기 쉽기 때문입니다.
`foldr` 호출을 보면 누구나 폴드임을 알지만, 명시적 재귀를 읽으려면 좀 더 생각해야 합니다.
:::

```{.haskell:ghci}
ghci> findKey "tenzing" phoneBook
Just "853-2492"
ghci> findKey "amelia" phoneBook
Just "555-2938"
ghci> findKey "christopher" phoneBook
Nothing
```

![레고 맵](assets/images/modules/legomap.png){.left width=214 height=240}

아주 잘 동작합니다!
친구의 전화번호가 있다면 `Just`로 감싼 번호를 얻고, 그렇지 않으면 `Nothing`을 얻습니다.

방금 `Data.List`의 `lookup` 함수를 구현했습니다.
키에 대응하는 값을 찾으려면 찾을 때까지 리스트의 모든 원소를 순회해야 합니다.
`Data.Map` 모듈은 내부적으로 트리로 구현되어 훨씬 빠른 연관 리스트와 많은 편의 함수를 제공합니다.
이제부터는 연관 리스트 대신 맵(map)을 다룬다고 하겠습니다.

`Data.Map`은 `Prelude`과 `Data.List`의 함수와 충돌하는 함수를 내보내므로 한정 임포트를 하겠습니다.

```{.haskell:hs}
import qualified Data.Map as Map
```

이 임포트 문을 스크립트에 넣고 GHCi로 스크립트를 불러오세요.

이제 `Data.Map`이 무엇을 제공하는지 살펴봅시다!
기본 함수들을 간단히 정리하겠습니다.

`fromList`{.label .function} 함수는 연관 리스트(리스트 형태)를 받아 동일한 연관 관계를 가진 맵을 반환합니다.

```{.haskell:ghci}
ghci> Map.fromList [("amelia","555-2938"),("freya","452-2928"),("neil","205-2928")]
fromList [("amelia","555-2938"),("freya","452-2928"),("neil","205-2928")]
ghci> Map.fromList [(1,2),(3,4),(3,2),(5,5)]
fromList [(1,2),(3,2),(5,5)]
```

원래 연관 리스트에 중복 키가 있다면 중복은 제거됩니다.
`fromList`의 타입 시그니처는 다음과 같습니다.

```{.haskell:hs}
Map.fromList :: (Ord k) => [(k, v)] -> Map.Map k v
```

타입 `k`과 `v`의 쌍을 담은 리스트를 받아 타입 `k`의 키를 타입 `v`으로 대응시키는 맵을 반환한다는 뜻입니다.
일반적인 리스트로 연관 리스트를 만들 때 키는 동등성 비교만 가능하면 되었지만(타입이 `Eq` 타입 클래스에 속함), 이제는 순서를 정할 수 있어야 합니다.
이는 `Data.Map` 모듈의 핵심 제약입니다.
키를 트리에 배치하려면 순서를 정할 수 있어야 합니다.

키가 `Ord` 타입 클래스에 속하지 않는 경우가 아니라면 키-값 연관 관계에는 항상 `Data.Map`을 사용하는 것이 좋습니다.

`empty`{.label .function}는 빈 맵을 나타냅니다.
인수를 받지 않고 빈 맵을 반환합니다.

```{.haskell:ghci}
ghci> Map.empty
fromList []
```

`insert`{.label .function}는 키, 값, 맵을 받아 기존 맵과 같으면서 그 키와 값이 삽입된 새 맵을 반환합니다.

```{.haskell:ghci}
ghci> Map.empty
fromList []
ghci> Map.insert 3 100 Map.empty
fromList [(3,100)]
ghci> Map.insert 5 600 (Map.insert 4 200 ( Map.insert 3 100  Map.empty))
fromList [(3,100),(4,200),(5,600)]
ghci> Map.insert 5 600 . Map.insert 4 200 . Map.insert 3 100 $ Map.empty
fromList [(3,100),(4,200),(5,600)]
```

빈 맵과 `insert` 및 폴드를 사용해 우리만의 `fromList`을 구현할 수 있습니다.
보세요.

```{.haskell:ghci}
fromList' :: (Ord k) => [(k,v)] -> Map.Map k v
fromList' = foldr (\(k,v) acc -> Map.insert k v acc) Map.empty
```

아주 직관적인 폴드입니다.
빈 맵에서 시작하고 오른쪽부터 접으며 키-값 쌍을 누산기에 삽입합니다.

`null`{.label .function}은 맵이 비어 있는지 확인합니다.

```{.haskell:ghci}
ghci> Map.null Map.empty
True
ghci> Map.null $ Map.fromList [(2,3),(5,5)]
False
```

`size`{.label .function}는 맵의 크기를 알려 줍니다.

```{.haskell:ghci}
ghci> Map.size Map.empty
0
ghci> Map.size $ Map.fromList [(2,4),(3,3),(4,2),(5,4),(6,4)]
5
```

`singleton`{.label .function}은 키와 값을 받아 정확히 하나의 대응 관계가 있는 맵을 만듭니다.

```{.haskell:ghci}
ghci> Map.singleton 3 9
fromList [(3,9)]
ghci> Map.insert 5 9 $ Map.singleton 3 9
fromList [(3,9),(5,9)]
```

`lookup`{.label .function}은 `Data.List`의 `lookup`과 비슷하지만 맵에 적용됩니다.
키에 해당하는 값을 찾으면 `Just something`을, 찾지 못하면 `Nothing`을 반환합니다.

`member`{.label .function}는 키와 맵을 받아 키가 맵 안에 있는지 알려 주는 술어입니다.

```{.haskell:ghci}
ghci> Map.member 3 $ Map.fromList [(3,6),(4,3),(6,9)]
True
ghci> Map.member 3 $ Map.fromList [(2,5),(4,5)]
False
```

`map`{.label .function}과 `filter`{.label .function}는 대응하는 리스트 함수와 비슷하게 동작합니다.

```{.haskell:ghci}
ghci> Map.map (*100) $ Map.fromList [(1,1),(2,4),(3,9)]
fromList [(1,100),(2,400),(3,900)]
ghci> Map.filter isUpper $ Map.fromList [(1,'a'),(2,'A'),(3,'b'),(4,'B')]
fromList [(2,'A'),(4,'B')]
```

`toList`{.label .function}는 `fromList`의 역함수입니다.

```{.haskell:ghci}
ghci> Map.toList . Map.insert 9 2 $ Map.singleton 4 3
[(4,3),(9,2)]
```

`keys`{.label .function}와 `elems`{.label .function}는 각각 키와 값의 리스트를 반환합니다.
`keys`는 `map fst . Map.toList`와 같고 `elems`는 `map snd . Map.toList`와 같습니다.

`fromListWith`{.label .function}은 멋진 작은 함수입니다.
`fromList`처럼 동작하지만 중복 키를 버리지 않고 전달받은 함수를 사용해 어떻게 처리할지 정합니다.
친구 한 명에게 번호가 여러 개 있을 수 있고 다음과 같이 연관 리스트를 만들었다고 합시다.

```{.haskell:hs}
phoneBook =
    [("amelia","555-2938")
    ,("amelia","342-2492")
    ,("freya","452-2928")
    ,("isabella","493-2928")
    ,("isabella","943-2929")
    ,("isabella","827-9162")
    ,("neil","205-2928")
    ,("roald","939-8282")
    ,("tenzing","853-2492")
    ,("tenzing","555-2111")
    ]
```

이를 맵으로 만들기 위해 그냥 `fromList`을 사용하면 몇 개의 번호를 잃어버립니다!
그래서 다음과 같이 하겠습니다.

```{.haskell:hs}
phoneBookToMap :: (Ord k) => [(k, String)] -> Map.Map k String
phoneBookToMap xs = Map.fromListWith (\number1 number2 -> number1 ++ ", " ++ number2) xs
```

```{.haskell:hs}
ghci> Map.lookup "isabella" $ phoneBookToMap phoneBook
"827-9162, 943-2929, 493-2928"
ghci> Map.lookup "roald" $ phoneBookToMap phoneBook
"939-8282"
ghci> Map.lookup "amelia" $ phoneBookToMap phoneBook
"342-2492, 555-2938"
```

중복 키를 발견하면 전달한 함수가 해당 키들의 값을 결합하여 다른 값으로 만듭니다.
먼저 연관 리스트의 모든 값을 원소 하나짜리 리스트로 만들고 `++`를 이용하여 번호들을 결합할 수도 있습니다.

```{.haskell:hs}
phoneBookToMap :: (Ord k) => [(k, a)] -> Map.Map k [a]
phoneBookToMap xs = Map.fromListWith (++) $ map (\(k,v) -> (k,[v])) xs
```

```{.haskell:ghci}
ghci> Map.lookup "isabella" $ phoneBookToMap phoneBook
["827-9162","943-2929","493-2928"]
```

꽤 멋지죠!
또 다른 사용 사례는 숫자의 연관 리스트로 맵을 만들면서 중복 키가 발견되면 키에 대한 가장 큰 값을 유지하려는 경우입니다.

```{.haskell:ghci}
ghci> Map.fromListWith max [(2,3),(2,5),(2,100),(3,29),(3,22),(3,11),(4,22),(4,15)]
fromList [(2,100),(3,29),(4,22)]
```

또는 같은 키의 값들을 더할 수도 있습니다.

```{.haskell:ghci}
ghci> Map.fromListWith (+) [(2,3),(2,5),(2,100),(3,29),(3,22),(3,11),(4,22),(4,15)]
fromList [(2,108),(3,62),(4,37)]
```

`insertWith`{.label .function}와 `insert`의 관계는 `fromListWith`과 `fromList`의 관계와 같습니다.
맵에 키-값 쌍을 삽입하되 이미 해당 키가 있다면 전달된 함수를 활용해 어떻게 처리할지 정합니다.

```{.haskell:ghci}
ghci> Map.insertWith (+) 3 100 $ Map.fromList [(3,4),(5,103),(6,339)]
fromList [(3,104),(5,103),(6,339)]
```

이것들은 `Data.Map`의 일부 함수일 뿐입니다.
전체 함수 목록은 [문서](https://hackage.haskell.org/package/containers/docs/Data-Map.html)에서 확인할 수 있습니다.

## Data.Set {#data-set}

![레고 집합](assets/images/modules/legosets.png){.right width=150 height=236}

`Data.Set` 모듈은 집합을 제공합니다.
수학의 집합과 같습니다.
집합은 리스트와 맵의 중간쯤 되는 자료구조입니다.
집합의 모든 원소는 유일합니다.
그리고 내부적으로 트리로 구현되므로(`Data.Map`의 맵과 비슷합니다) 순서가 정해져 있습니다.
소속 여부 확인, 삽입, 삭제 등의 작업은 리스트에서 같은 작업을 할 때보다 훨씬 빠릅니다.
집합에서 가장 흔한 연산은 원소 삽입, 소속 여부 확인, 리스트로 변환하는 것입니다.

`Data.Set`의 이름들이 `Prelude`과 `Data.List`의 많은 이름과 충돌하므로 한정 임포트를 합니다.

스크립트에 다음 임포트 문을 넣습니다.

```{.haskell:ghci}
import qualified Data.Set as Set
```

그리고 GHCi를 통해 스크립트를 불러옵니다.

두 개의 텍스트가 있다고 합시다.
두 텍스트 모두에 사용된 문자가 무엇인지 알아내고 싶습니다.

```{.haskell:ghci}
text1 = "I just had an anime dream. Anime... Reality... Are they so different?"
text2 = "The old man left his garbage can out and now his trash is all over my lawn!"
```

`fromList`{.label .function} 함수는 예상한 대로 동작합니다.
리스트를 받아 집합으로 변환합니다.

```{.haskell:ghci}
ghci> let set1 = Set.fromList text1
ghci> let set2 = Set.fromList text2
ghci> set1
fromList " .?AIRadefhijlmnorstuy"
ghci> set2
fromList " !Tabcdefghilmnorstuvwy"
```

보시다시피 항목들은 정렬되어 있고 각 원소는 유일합니다.
이제 `intersection`{.label .function} 함수를 사용하여 두 집합이 공유하는 원소를 확인합시다.

```{.haskell:ghci}
ghci> Set.intersection set1 set2
fromList " adefhilmnorstuy"
```

`difference`{.label .function} 함수를 사용해 첫 번째 집합에는 있지만 두 번째에는 없는 문자와 그 반대의 경우를 알아볼 수 있습니다.

```{.haskell:ghci}
ghci> Set.difference set1 set2
fromList ".?AIRj"
ghci> Set.difference set2 set1
fromList "!Tbcgvw"
```

또는 `union`{.label .function}을 이용해 두 문장에 사용된 모든 서로 다른 문자를 확인할 수 있습니다.

```{.haskell:ghci}
ghci> Set.union set1 set2
fromList " !.?AIRTabcdefghijlmnorstuvwy"
```

`null`{.label .function}, `size`{.label .function}, `member`{.label .function}, `empty`{.label .function}, `singleton`{.label .function}, `insert`{.label .function}, `delete`{.label .function} 함수는 모두 예상한 대로 동작합니다.

```{.haskell:ghci}
ghci> Set.null Set.empty
True
ghci> Set.null $ Set.fromList [3,4,5,5,4,3]
False
ghci> Set.size $ Set.fromList [3,4,5,3,4,5]
3
ghci> Set.singleton 9
fromList [9]
ghci> Set.insert 4 $ Set.fromList [9,3,8,1]
fromList [1,3,4,8,9]
ghci> Set.insert 8 $ Set.fromList [5..10]
fromList [5,6,7,8,9,10]
ghci> Set.delete 4 $ Set.fromList [3,4,5,4,3,4,5]
fromList [3,5]
```

부분집합이나 진부분집합인지 확인할 수도 있습니다.
집합 B가 집합 A의 모든 원소를 포함하면 A는 B의 부분집합입니다.
집합 B가 A의 모든 원소를 포함하면서 더 많은 원소를 가지면 A는 B의 진부분집합입니다.

```{.haskell:ghci}
ghci> Set.fromList [2,3,4] `Set.isSubsetOf` Set.fromList [1,2,3,4,5]
True
ghci> Set.fromList [1,2,3,4,5] `Set.isSubsetOf` Set.fromList [1,2,3,4,5]
True
ghci> Set.fromList [1,2,3,4,5] `Set.isProperSubsetOf` Set.fromList [1,2,3,4,5]
False
ghci> Set.fromList [2,3,4,8] `Set.isSubsetOf` Set.fromList [1,2,3,4,5]
False
```

집합에 `map`{.label .function}을 적용하거나 `filter`{.label .function}를 적용할 수도 있습니다.

```{.haskell:ghci}
ghci> Set.filter odd $ Set.fromList [3,4,5,6,7,2,3,4]
fromList [3,5,7]
ghci> Set.map (+1) $ Set.fromList [3,4,5,6,7,2,3,4]
fromList [3,4,5,6,7,8]
```

집합을 이용하여 리스트의 중복 원소를 제거할 때는 먼저 `fromList`로 집합을 만든 다음 `toList`{.label .function}로 다시 리스트로 변환하곤 합니다.
`Data.List`의 `nub` 함수도 이미 그런 작업을 하지만, 큰 리스트에서는 `nub`을 쓰는 것보다 집합으로 만들었다가 리스트로 변환하는 것이 훨씬 빠릅니다.
그러나 `nub`은 리스트 원소의 타입이 `Eq` 타입 클래스에 속하기만 하면 되지만 집합을 만들려면 리스트 원소의 타입이 `Ord`에 속해야 합니다.

```{.haskell:ghci}
ghci> let setNub xs = Set.toList $ Set.fromList xs
ghci> setNub "HEY WHATS CRACKALACKIN"
" ACEHIKLNRSTWY"
ghci> nub "HEY WHATS CRACKALACKIN"
"HEY WATSCRKLIN"
```

큰 리스트에서는 일반적으로 `setNub`이 `nub`보다 빠르지만, 보다시피 `nub`은 리스트 원소의 순서를 유지하는 반면 `setNub`은 그렇지 않습니다.

## 직접 모듈 만들기 {#making-our-own-modules}

![모듈 만들기](assets/images/modules/making_modules.png){.right width=345 height=224}

지금까지 멋진 모듈 몇 가지를 살펴보았는데, 직접 모듈을 만들려면 어떻게 해야 할까요?
거의 모든 프로그래밍 언어는 코드를 여러 파일로 나눌 수 있게 해 주며 하스켈도 마찬가지입니다.
프로그램을 만들 때 비슷한 목적을 위한 함수와 타입을 하나의 모듈에 넣는 것은 좋은 습관입니다.
그러면 다른 프로그램에서 모듈만 임포트해 그 함수들을 쉽게 재사용할 수 있습니다.

몇 가지 기하학적 도형의 부피와 넓이를 계산하는 함수를 제공하는 작은 모듈을 만들면서 직접 모듈을 만드는 방법을 살펴봅시다.
`Geometry.hs`라는 파일부터 만들겠습니다.

모듈이 함수를 *내보낸다*고 말합니다.
이는 모듈을 임포트하면 모듈이 내보내는 함수를 사용할 수 있다는 뜻입니다.
모듈은 함수가 내부적으로 호출하는 함수도 정의할 수 있지만 우리는 내보낸 함수만 보고 사용할 수 있습니다.

모듈의 시작 부분에서 모듈 이름을 지정합니다.
`Geometry.hs`라는 파일이 있다면 모듈 이름은 `Geometry`로 해야 합니다.
그런 다음 내보낼 함수들을 지정하고 그 뒤에 함수 작성을 시작할 수 있습니다.
다음과 같이 시작합시다.

```{.haskell:ghci}
module Geometry
( sphereVolume
, sphereArea
, cubeVolume
, cubeArea
, cuboidArea
, cuboidVolume
) where
```

보다시피 구, 정육면체, 직육면체의 겉넓이와 부피를 계산할 것입니다.
함수들을 정의해 봅시다.

```{.haskell:ghci}
module Geometry
( sphereVolume
, sphereArea
, cubeVolume
, cubeArea
, cuboidArea
, cuboidVolume
) where

sphereVolume :: Float -> Float
sphereVolume radius = (4.0 / 3.0) * pi * (radius ^ 3)

sphereArea :: Float -> Float
sphereArea radius = 4 * pi * (radius ^ 2)

cubeVolume :: Float -> Float
cubeVolume side = cuboidVolume side side side

cubeArea :: Float -> Float
cubeArea side = cuboidArea side side side

cuboidVolume :: Float -> Float -> Float -> Float
cuboidVolume a b c = rectangleArea a b * c

cuboidArea :: Float -> Float -> Float -> Float
cuboidArea a b c = rectangleArea a b * 2 + rectangleArea a c * 2 + rectangleArea c b * 2

rectangleArea :: Float -> Float -> Float
rectangleArea a b = a * b
```

아주 기본적인 기하학입니다.
하지만 몇 가지 주목할 점이 있습니다.
정육면체는 직육면체의 특별한 경우이므로 모든 변의 길이가 같은 직육면체로 취급하여 겉넓이와 부피를 정의했습니다.
변의 길이로 직사각형의 넓이를 계산하는 `rectangleArea`라는 보조 함수도 정의했습니다.
그저 곱셈이므로 아주 단순합니다.
모듈의 함수(즉 `cuboidArea`와 `cuboidVolume`)에서 이 함수를 사용하지만 내보내지는 않았습니다!
모듈이 3차원 도형을 다루는 함수만 제공하도록 `rectangleArea`를 사용했지만 내보내지는 않았습니다.

모듈을 만들 때는 보통 구현이 숨겨지도록 모듈의 인터페이스 역할을 하는 함수만 내보냅니다.
누군가 `Geometry` 모듈을 사용한다면 내보내지 않은 함수에는 신경 쓸 필요가 없습니다.
새 버전에서 그 함수들을 완전히 바꾸거나 삭제해도(`rectangleArea`를 삭제하고 `*`만 쓰는 식으로) 누구도 불편해하지 않을 것입니다. 애초에 내보내지 않았기 때문입니다.

모듈을 사용하려면 다음과 같이 합니다.

```{.haskell:ghci}
import Geometry
```

단, `Geometry.hs`는 이를 임포트하는 프로그램과 같은 폴더에 있어야 합니다.

모듈은 계층적 구조를 가질 수도 있습니다.
각 모듈에는 여러 하위 모듈이 있을 수 있고, 그 하위 모듈들도 자체 하위 모듈을 가질 수 있습니다.
`Geometry`가 도형별로 하나씩 세 개의 하위 모듈을 가진 모듈이 되도록 함수들을 나누어 봅시다.

먼저 `Geometry`라는 폴더를 만듭니다.
대문자 G에 주의하세요.
그 안에 `Sphere.hs`, `Cuboid.hs`, `Cube.hs` 세 파일을 넣습니다.
파일에는 다음 내용이 들어갑니다.

`Sphere.hs`

```{.haskell:ghci}
module Geometry.Sphere
( volume
, area
) where

volume :: Float -> Float
volume radius = (4.0 / 3.0) * pi * (radius ^ 3)

area :: Float -> Float
area radius = 4 * pi * (radius ^ 2)
```

`Cuboid.hs`

```{.haskell:ghci}
module Geometry.Cuboid
( volume
, area
) where

volume :: Float -> Float -> Float -> Float
volume a b c = rectangleArea a b * c

area :: Float -> Float -> Float -> Float
area a b c = rectangleArea a b * 2 + rectangleArea a c * 2 + rectangleArea c b * 2

rectangleArea :: Float -> Float -> Float
rectangleArea a b = a * b
```

`Cube.hs`

```{.haskell:ghci}
module Geometry.Cube
( volume
, area
) where

import qualified Geometry.Cuboid as Cuboid

volume :: Float -> Float
volume side = Cuboid.volume side side side

area :: Float -> Float
area side = Cuboid.area side side side
```

좋습니다!
먼저 `Geometry.Sphere`입니다.
`Geometry`라는 폴더에 넣고 모듈 이름을 `Geometry.Sphere`로 정의했다는 점에 주목하세요.
직육면체에 대해서도 똑같이 했습니다.
세 하위 모듈 모두 같은 이름의 함수들을 정의했다는 점에도 주목하세요.
서로 다른 모듈이므로 이렇게 할 수 있습니다.
`Geometry.Cube`에서 `Geometry.Cuboid`의 함수들을 사용하려 하지만, `Geometry.Cube`와 이름이 같은 함수를 내보내므로 단순히 `import Geometry.Cuboid`라고 할 수는 없습니다.
그래서 한정 임포트를 하면 모든 것이 잘 동작합니다.

이제 `Geometry` 폴더와 같은 수준에 있는 파일에서는 예를 들어 다음과 같이 할 수 있습니다.

```{.haskell:ghci}
import Geometry.Sphere
```

이제 `area`와 `volume`를 호출하면 구의 겉넓이와 부피를 얻습니다.
이러한 모듈을 두 개 이상 사용하려면 같은 이름의 함수를 내보내기 때문에 한정 임포트를 해야 합니다.
그래서 다음처럼 작성합니다.

```{.haskell:ghci}
import qualified Geometry.Sphere as Sphere
import qualified Geometry.Cuboid as Cuboid
import qualified Geometry.Cube as Cube
```

이제 `Sphere.area`, `Sphere.volume`, `Cuboid.area` 등을 호출하면 각각 해당 도형의 겉넓이나 부피를 계산합니다.

다음번에 함수가 아주 많은 큰 파일을 작성하게 된다면, 어떤 함수들이 공통 목적을 가지고 있는지 살펴보고 별도 모듈에 넣을 수 있을지 생각해 보세요.
다음에 같은 기능 중 일부가 필요한 프로그램을 작성할 때는 그 모듈을 임포트하기만 하면 됩니다.

