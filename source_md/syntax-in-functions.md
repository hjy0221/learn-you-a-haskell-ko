---
chapter: 4
title: "함수의 문법"
---

## 패턴 매칭 {#pattern-matching}

![넷!](assets/images/syntax-in-functions/pattern.png){.right width=162 height=250}

이번 장에서는 Haskell의 멋진 문법 구조 몇 가지를 다루겠습니다. 먼저 패턴 매칭(pattern matching)부터 시작합니다.
패턴 매칭은 어떤 데이터가 따라야 할 패턴을 명시한 다음 데이터가 그 패턴에 맞는지 확인하고, 해당 패턴에 따라 데이터를 분해하는 것입니다.

함수를 정의할 때 서로 다른 패턴에 대해 각각의 함수 본문을 정의할 수 있습니다.
이를 통해 간결하고 읽기 쉬운 깔끔한 코드를 작성할 수 있습니다.
숫자, 문자, 리스트, 튜플 등 어떤 자료형에 대해서도 패턴 매칭을 할 수 있습니다.
입력한 수가 7인지 아닌지 확인하는 아주 간단한 함수를 만들어 봅시다.

```{.haskell:hs}
lucky :: (Integral a) => a -> String
lucky 7 = "LUCKY NUMBER SEVEN!"
lucky x = "Sorry, you're out of luck, pal!"
```

`lucky`을 호출하면 위에서 아래로 패턴을 검사하고, 어떤 패턴에 맞으면 그에 대응하는 함수 본문을 사용합니다.
어떤 수가 여기서 첫 번째 패턴에 맞으려면 그 수가 7이어야 합니다.
그렇지 않으면 두 번째 패턴으로 넘어갑니다. 두 번째 패턴은 무엇이든 매칭하고 그것을 `x`에 바인딩(binding)합니다.
이 함수는 if 구문을 사용해서도 구현할 수 있었습니다.
그런데 1부터 5까지의 수에 대해서는 그 수를 말하고 다른 수에는 `"Not between 1 and 5"`이라고 말하는 함수를 원한다면 어떨까요?
패턴 매칭을 사용하지 않는다면 상당히 복잡한 if then else 트리를 만들어야 할 것입니다.
하지만 패턴 매칭을 사용하면 다음과 같습니다:

```{.haskell:hs}
sayMe :: (Integral a) => a -> String
sayMe 1 = "One!"
sayMe 2 = "Two!"
sayMe 3 = "Three!"
sayMe 4 = "Four!"
sayMe 5 = "Five!"
sayMe x = "Not between 1 and 5"
```

마지막 패턴(모든 경우를 처리하는 패턴)을 맨 위로 옮기면 항상 `"Not between 1 and 5"`이라고 말한다는 점에 유의하세요. 그 패턴이 모든 숫자를 잡아내므로 이후의 패턴으로 넘어가 검사할 기회가 없기 때문입니다.

앞서 구현했던 팩토리얼 함수를 기억하나요?
어떤 수 `n`의 팩토리얼을 `product [1..n]`로 정의했습니다.
수학에서 보통 정의하는 방법처럼 팩토리얼 함수를 *재귀적으로* 정의할 수도 있습니다.
먼저 0의 팩토리얼은 1이라고 합니다.
그다음 양의 정수의 팩토리얼은 그 정수에 바로 이전 정수의 팩토리얼을 곱한 값이라고 선언합니다.
이를 Haskell로 표현하면 다음과 같습니다.

```{.haskell:hs}
factorial :: (Integral a) => a -> a
factorial 0 = 1
factorial n = n * factorial (n - 1)
```

함수를 재귀적으로 정의한 것은 이번이 처음입니다.
재귀는 Haskell에서 중요하므로 나중에 더 자세히 살펴보겠습니다.
간단히 말하면 예를 들어 3의 팩토리얼을 구할 때 다음과 같은 일이 일어납니다.
`3 * factorial 2`을 계산하려고 합니다.
2의 팩토리얼은 `2 * factorial 1`이므로 현재 `3 * (2 * factorial 1)`을 얻었습니다.
`factorial 1`은 `1 * factorial 0`이므로 `3 * (2 * (1 * factorial 0))`이 됩니다.
이제 핵심입니다. 0의 팩토리얼을 1이라고 정의했고, 모든 경우를 처리하는 패턴보다 이 패턴을 먼저 만나므로 그냥 1을 반환합니다.
따라서 최종 결과는 `3 * (2 * (1 * 1))`과 같습니다.
두 번째 패턴을 첫 번째 패턴 위에 썼다면 0을 포함한 모든 수를 잡아내므로 계산이 영원히 끝나지 않았을 것입니다.
그래서 패턴을 명시할 때 순서가 중요하며, 가장 구체적인 패턴을 먼저 명시하고 더 일반적인 패턴을 나중에 두는 것이 좋습니다.

패턴 매칭은 실패할 수도 있습니다.
함수를 다음과 같이 정의하고:

```{.haskell:hs}
charName :: Char -> String
charName 'a' = "Albert"
charName 'b' = "Broseph"
charName 'c' = "Cecil"
```

예상하지 않았던 입력으로 함수를 호출하면 다음과 같은 일이 일어납니다:

```{.haskell: .ghci}
ghci> charName 'a'
"Albert"
ghci> charName 'b'
"Broseph"
ghci> charName 'h'
"*** Exception: tut.hs:(53,0)-(55,21): Non-exhaustive patterns in function charName
```

모든 경우를 포괄하지 못하는 패턴(non-exhaustive patterns)이 있다고 불평합니다. 당연한 지적입니다.
패턴을 만들 때는 예상하지 못한 입력으로 인해 프로그램이 중단되지 않도록 항상 모든 경우를 처리하는 패턴을 포함하는 것이 좋습니다.

튜플에도 패턴 매칭을 사용할 수 있습니다.
이차원 공간의 두 벡터(쌍의 형태)를 받아 더하는 함수를 만들고 싶다면 어떨까요?
두 벡터를 더하려면 x 성분을 서로 더하고 y 성분을 서로 더합니다.
패턴 매칭을 모르는 상태였다면 다음과 같이 작성했을 것입니다:

```{.haskell:hs}
addVectors :: (Num a) => (a, a) -> (a, a) -> (a, a)
addVectors a b = (fst a + fst b, snd a + snd b)
```

잘 동작하지만 더 좋은 방법이 있습니다.
패턴 매칭을 사용하도록 함수를 수정해 봅시다.

```{.haskell:hs}
addVectors :: (Num a) => (a, a) -> (a, a) -> (a, a)
addVectors (x1, y1) (x2, y2) = (x1 + x2, y1 + y2)
```

됐습니다!
훨씬 좋습니다.
이 패턴 자체가 이미 모든 경우를 처리하는 패턴이라는 사실에 유의하세요.
`addVectors`의 타입(두 경우 모두)은 `addVectors :: (Num a) => (a, a) -> (a, a) - > (a, a)`이므로 두 쌍을 매개변수로 받는다는 것이 보장됩니다.

`fst`과 `snd`는 쌍의 구성 요소를 추출합니다.
그렇다면 삼중 튜플은 어떨까요?
그런 기능을 제공하는 함수는 없지만 직접 만들 수 있습니다.

```{.haskell:hs}
first :: (a, b, c) -> a
first (x, _, _) = x

second :: (a, b, c) -> b
second (_, y, _) = y

third :: (a, b, c) -> c
third (_, _, z) = z
```

`_`는 리스트 컴프리헨션에서와 같은 의미입니다.
그 부분이 무엇인지 전혀 신경 쓰지 않는다는 뜻으로 그냥 `_`를 씁니다.

생각난 김에 말씀드리면 리스트 컴프리헨션에서도 패턴 매칭을 할 수 있습니다.
다음을 확인해 보세요:

```{.haskell: .ghci}
ghci> let xs = [(1,3), (4,3), (2,4), (5,3), (5,6), (3,1)]
ghci> [a+b | (a,b) <- xs]
[4,7,6,8,11,4]
```

패턴 매칭에 실패하면 그저 다음 원소로 넘어갑니다.

리스트 자체도 패턴 매칭에 사용할 수 있습니다.
빈 리스트 `[]`이나 `:`와 빈 리스트를 포함하는 패턴을 매칭할 수 있습니다.
하지만 `[1,2,3]`은 `1:2:3:[]`의 문법적 편의 표현일 뿐이므로 앞의 패턴을 사용해도 됩니다.
`x:xs`과 같은 패턴은 리스트의 머리를 `x`에, 나머지를 `xs`에 바인딩합니다. 원소가 하나뿐이어서 `xs`가 빈 리스트가 되는 경우에도 그렇습니다.

::: {.hintbox}
**참고**: `x:xs` 패턴은 특히 재귀 함수에서 자주 사용합니다.
다만 `:`이 들어 있는 패턴은 길이가 1 이상인 리스트에만 매칭됩니다.
:::

예를 들어 첫 세 원소를 각각 변수에 바인딩하고 리스트의 나머지를 다른 변수에 바인딩하려면 `x:y:z:zs`과 같은 형태를 사용할 수 있습니다.
이 패턴은 원소가 세 개 이상인 리스트에서만 매칭됩니다.

이제 리스트를 대상으로 패턴 매칭하는 방법을 알았으니 `head` 함수를 직접 구현해 봅시다.

```{.haskell:hs}
head' :: [a] -> a
head' [] = error "Can't call head on an empty list, dummy!"
head' (x:_) = x
```

동작하는지 확인합시다:

```{.haskell: .ghci}
ghci> head' [4,5,6]
4
ghci> head' "Hello"
'H'
```

멋지죠!
여러 변수에 바인딩하고 싶다면(그중 하나가 단지 `_`여서 실제로 바인딩하지 않는다고 해도) 괄호로 감싸야 한다는 점에 주목하세요.
또한 우리가 사용한 `error` 함수도 살펴보세요.
문자열을 받아 어떤 오류가 발생했는지에 대한 정보로 사용하면서 런타임 오류를 일으킵니다.
프로그램을 중단시키므로 너무 많이 사용하는 것은 좋지 않습니다.
하지만 빈 리스트에 `head`를 호출하는 것은 의미가 없습니다.

리스트의 처음 몇 원소를 (불)편리한 영어 표현으로 알려 주는 간단한 함수를 만들어 봅시다.

```{.haskell:hs}
tell :: (Show a) => [a] -> String
tell [] = "The list is empty"
tell (x:[]) = "The list has one element: " ++ show x
tell (x:y:[]) = "The list has two elements: " ++ show x ++ " and " ++ show y
tell (x:y:_) = "This list is long. The first two elements are: " ++ show x ++ " and " ++ show y
```

이 함수는 빈 리스트, 원소가 하나인 리스트, 원소가 두 개인 리스트, 원소가 두 개보다 많은 리스트를 모두 처리하므로 안전합니다.
`(x:[])`과 `(x:y:[])`는 `[x]`과 `[x,y]`로 다시 작성할 수 있다는 점에 주목하세요(문법적 편의 표현이므로 괄호가 필요 없습니다).
`(x:y:_)`는 길이가 2 이상인 어떤 리스트에도 매칭되므로 대괄호로 다시 작성할 수 없습니다.

이미 리스트 컴프리헨션으로 우리만의 `length` 함수를 구현했습니다.
이제 패턴 매칭과 약간의 재귀를 사용해 구현하겠습니다:

```{.haskell:hs}
length' :: (Num b) => [a] -> b
length' [] = 0
length' (_:xs) = 1 + length' xs
```

이는 앞에서 작성한 팩토리얼 함수와 비슷합니다.
먼저 알려진 입력, 즉 빈 리스트에 대한 결과를 정의했습니다.
이것은 종료 조건(edge condition)이라고도 합니다.
그다음 두 번째 패턴에서는 리스트를 머리와 꼬리로 분리합니다.
길이는 1에 꼬리의 길이를 더한 값이라고 합니다.
머리가 무엇인지 실제로 신경 쓰지 않기 때문에 머리를 매칭하는 데 `_`를 사용합니다.
또 리스트의 가능한 모든 패턴을 처리했다는 점에도 유의하세요.
첫 번째 패턴은 빈 리스트에 매칭되고, 두 번째 패턴은 빈 리스트가 아닌 모든 리스트에 매칭됩니다.

`length'`에 `"ham"`을 적용하면 어떤 일이 일어나는지 살펴봅시다.
먼저 빈 리스트인지 확인합니다.
빈 리스트가 아니므로 두 번째 패턴으로 넘어갑니다.
두 번째 패턴에 매칭되고, 머리와 꼬리로 나눈 뒤 머리를 버렸으므로 거기서 길이는 `1 + length' "am"`라고 합니다.
좋습니다.
`"am"`의 `length'`도 마찬가지로 `1 + length' "m"`입니다.
따라서 현재 `1 + (1 + length' "m")`이 되었습니다.
`length' "m"`은 `1 + length' ""`입니다(`1 + length' []`이라고도 쓸 수 있습니다).
그리고 `length' []`을 `0`으로 정의했습니다.
결국 `1 + (1 + (1 + 0))`이 됩니다.

`sum`을 구현해 봅시다.
빈 리스트의 합은 0임을 알고 있습니다.
이를 패턴으로 기술합니다.
또 리스트의 합은 머리에 나머지 리스트의 합을 더한 값임을 알고 있습니다.
따라서 이를 적으면 다음과 같습니다:

```{.haskell:nogutter:nocontrols:hs}
sum' :: (Num a) => [a] -> a
sum' [] = 0
sum' (x:xs) = x + sum' xs
```

*as 패턴(as patterns)*이라는 것도 있습니다.
패턴에 따라 무언가를 분해해 이름에 바인딩하면서 동시에 전체에 대한 참조도 유지하는 편리한 방법입니다.
패턴 앞에 이름과 `@` 기호를 두면 됩니다.
예를 들어 `xs@(x:y:ys)` 패턴이 있습니다.
이 패턴은 `x:y:ys`과 정확히 같은 것에 매칭되지만 함수 본문에서 `x:y:ys`을 다시 입력하는 대신 `xs`로 전체 리스트를 쉽게 얻을 수 있습니다.
간단한 예제입니다:

```{.haskell:nogutter:nocontrols:hs}
capital :: String -> String
capital "" = "Empty string, whoops!"
capital all@(x:xs) = "The first letter of " ++ all ++ " is " ++ [x]
```

```{.haskell:ghci}
ghci> capital "Dracula"
"The first letter of Dracula is D"
```

보통 더 큰 패턴에 대해 매칭하면서 함수 본문에서 전체를 다시 사용해야 할 때 반복되는 코드를 피하려고 as 패턴을 사용합니다.

한 가지 더 있습니다. 패턴 매칭에는 `++`를 사용할 수 없습니다.
`(xs ++ ys)`에 대해 패턴 매칭을 시도하면 첫 번째 리스트와 두 번째 리스트에는 각각 무엇이 들어가야 할까요?
별로 말이 되지 않습니다.
`(xs ++ [x,y,z])` 또는 그냥 `(xs ++ [x])`에 매칭하는 것은 의미가 있을 것 같지만 리스트의 특성상 그렇게 할 수 없습니다.

## 가드, 가드! {#guards-guards}

![경비원들](assets/images/syntax-in-functions/guards.png){.left width=83 height=180}

패턴이 값이 특정 형태에 부합하는지 확인하고 그 값을 분해하는 방법이라면, 가드(guard)는 값의 어떤 속성(또는 여러 속성)이 참인지 거짓인지 검사하는 방법입니다.
이는 if 구문과 매우 비슷하게 들리며 실제로 유사합니다.
하지만 조건이 여러 개 있을 때 가드는 훨씬 읽기 쉽고 패턴과도 잘 어울립니다.

문법을 설명하기보다 바로 가드를 사용한 함수를 만들어 봅시다.
주어진 [밀도](https://en.wikipedia.org/wiki/Density)에 따라 다르게 응답하는 단순한 함수를 만들겠습니다.
밀도(또는 비질량)는 어떤 물질의 단위 부피당 질량입니다(여기서는 리터당 그램).
공기의 밀도가 1.2g/L이므로 어떤 물질의 밀도가 1.2보다 작다면 공기 중에 떠오릅니다.
물의 밀도인 1000g/L보다 크다면 물에 가라앉습니다.
그 사이는 공기 중으로 떠오르지도, 물에 가라앉지도 않는 물질(대개 사람처럼)이라고 생각합니다.
함수는 다음과 같습니다(지금은 밀도를 계산하지 않고, 밀도를 받아 응답하기만 합니다).

```{.haskell:hs}
densityTell :: (RealFloat a) => a -> String
densityTell density
    | density < 1.2 = "Wow! You're going for a ride in the sky!"
    | density <= 1000.0 = "Have fun swimming, but watch out for sharks!"
    | otherwise   = "If it's sink or swim, you're going to sink."
```

가드는 함수 이름과 매개변수 뒤에 이어지는 세로줄로 나타냅니다.
보통 오른쪽으로 조금 들여쓰기하여 정렬합니다.
가드는 기본적으로 불리언 표현식입니다.
평가 결과가 `True`이면 해당 함수 본문을 사용합니다.
`False`이면 다음 가드로 넘어가 검사를 계속합니다.
이 함수를 `24.3`과 함께 호출하면 먼저 `1.2`보다 작은지 검사합니다.
작지 않으므로 다음 가드로 넘어갑니다.
두 번째 가드를 검사하면 `24.3`가 `1000.0`보다 작기 때문에 두 번째 문자열을 반환합니다.

명령형 언어의 크고 중첩된 if else 분기를 연상시키지만, 이 방식이 훨씬 더 좋고 읽기 쉽습니다.
크고 중첩된 if else 분기는 일반적으로 권장되지 않지만 때로는 문제가 너무 명확히 구분된 경우로 정의되어 피할 수 없습니다.
가드는 이럴 때 매우 좋은 대안입니다.

마지막 가드는 많은 경우 `otherwise`입니다.
`otherwise`는 그저 `otherwise = True`로 정의되어 모든 경우를 잡아냅니다.
이는 패턴과 유사하지만 패턴은 입력이 특정 패턴에 맞는지, 가드는 불리언 조건을 검사합니다.
함수의 모든 가드가 `False`로 평가된다면(그리고 `otherwise`라는 모든 경우를 처리하는 가드를 제공하지 않았다면) 평가는 다음 **패턴**으로 넘어갑니다.
이렇게 패턴과 가드를 함께 잘 사용할 수 있습니다.
적절한 가드나 패턴을 찾지 못하면 오류가 발생합니다.

물론 원하는 수만큼의 매개변수를 받는 함수에 가드를 사용할 수도 있습니다.
사용자가 함수를 호출하기 전에 직접 물질의 밀도를 계산하게 하는 대신, 질량(그램)과 부피(리터)를 받도록 함수를 수정해 봅시다.

```{.haskell:hs}
densityTell :: (RealFloat a) => a -> a -> String
densityTell mass volume
    | mass / volume < 1.2 = "Wow! You're going for a ride in the sky!"
    | mass / volume <= 1000.0 = "Have fun swimming, but watch out for sharks!"
    | otherwise   = "If it's sink or swim, you're going to sink."
```

고양이 사료가 물에 뜨는지 확인해 봅시다...

```{.haskell:ghci}
ghci> densityTell 400 1
"Have fun swimming, but watch out for sharks!"
```

뜨는 것 같네요!
적어도 수영장에 녹아 버리기 전까지는요...
으악!

함수 이름과 매개변수 직후, 첫 번째 가드 앞에는 `=` 기호가 없다는 점에 유의하세요.
많은 초보자가 가끔 그 위치에 기호를 넣어서 문법 오류를 겪습니다.

또 하나의 매우 간단한 예로 우리만의 `max` 함수를 구현해 봅시다.
기억하다시피 서로 비교할 수 있는 두 값을 받아 더 큰 값을 반환합니다.

```{.haskell:hs}
max' :: (Ord a) => a -> a -> a
max' a b
    | a > b     = a
    | otherwise = b
```

가드를 한 줄에 쓸 수도 있습니다. 다만 아주 짧은 함수라고 하더라도 읽기 어렵기 때문에 권장하지는 않습니다.
그래도 예를 보여 주기 위해 `max'`를 이렇게 작성할 수 있습니다:

```{.haskell:hs}
max' :: (Ord a) => a -> a -> a
max' a b | a > b = a | otherwise = b
```

으웩!
전혀 읽기 좋지 않군요!
계속해서 가드를 사용해 우리만의 `compare`를 구현합시다.

```{.haskell:hs}
myCompare :: (Ord a) => a -> a -> Ordering
a `myCompare` b
    | a > b     = GT
    | a == b    = EQ
    | otherwise = LT
```

```{.haskell:hs}
ghci> 3 `myCompare` 2
GT
```

::: {.hintbox}
**참고:** 백틱으로 함수를 중위 형태로 호출할 수 있을 뿐만 아니라 백틱으로 함수를 정의할 수도 있습니다.
때로는 그런 방식이 더 읽기 쉽습니다.
:::

## 어디에? (Where!?) {#where}

앞 절에서 밀도를 계산하고 그에 따라 응답하는 함수를 다음과 같이 정의했습니다:

```{.haskell:hs}
densityTell :: (RealFloat a) => a -> a -> String
densityTell mass volume
    | mass / volume < 1.2 = "Wow! You're going for a ride in the sky!"
    | mass / volume <= 1000.0 = "Have fun swimming, but watch out for sharks!"
    | otherwise   = "If it's sink or swim, you're going to sink."
```

여기서 같은 내용을 두 번 반복하고 있다는 점을 보세요.
두 번 반복하고 있습니다.
프로그래밍하면서 자기 말을(두 번) 반복하는 것은 머리를 발로 차이는 것만큼이나 바람직하지 않습니다.
같은 표현식을 두 번 반복하므로 이를 한 번 계산하고 이름에 바인딩한 다음 표현식 대신 그 이름을 사용하면 이상적일 것입니다.
다음과 같이 함수를 수정할 수 있습니다:

```{.haskell:hs}
densityTell :: (RealFloat a) => a -> a -> String
densityTell mass volume
    | density < 1.2 = "Wow! You're going for a ride in the sky!"
    | density <= 1000.0 = "Have fun swimming, but watch out for sharks!"
    | otherwise   = "If it's sink or swim, you're going to sink."
    where density = mass / volume
```

가드 뒤에 `where` 키워드를 두고(보통 세로줄과 같은 정도로 들여쓰는 것이 좋습니다) 여러 이름이나 함수를 정의합니다.
이 이름들은 모든 가드에서 볼 수 있으므로 반복할 필요가 없다는 장점이 있습니다.
밀도를 조금 다른 방식으로 계산하고 싶다면 한 번만 바꾸면 됩니다.
이름을 붙여서 가독성을 높이기도 하고, 여기서 `density` 변수와 같은 값을 한 번만 계산하므로 프로그램이 더 빨라질 수도 있습니다.
조금 과하다 싶을 정도로 함수를 다음과 같이 표현할 수도 있습니다:

```{.haskell:hs}
densityTell :: (RealFloat a) => a -> a -> String
densityTell mass volume
    | density < air = "Wow! You're going for a ride in the sky!"
    | density <= water = "Have fun swimming, but watch out for sharks!"
    | otherwise   = "If it's sink or swim, you're going to sink."
    where density = mass / volume
          air = 1.2
          water = 1000.0
```

함수의 `where` 블록에서 정의한 이름은 해당 함수에서만 볼 수 있으므로 다른 함수의 이름 공간을 오염시킬까 걱정하지 않아도 됩니다.
모든 이름이 한 열에 정렬되어 있다는 점을 보세요.
제대로 정렬하지 않으면 Haskell은 그것들이 같은 블록의 일부인지 알 수 없어 혼란스러워합니다.

`where` 바인딩은 서로 다른 패턴의 함수 본문 사이에 공유되지 않습니다.
한 함수의 여러 패턴에서 어떤 공유 이름에 접근하고 싶다면 전역으로 정의해야 합니다.

`where` 바인딩으로 **패턴 매칭**도 할 수 있습니다!
앞의 함수에서 `where` 블록을 다음과 같이 다시 작성할 수 있었습니다:

```{.haskell:hs}
...
    where density = mass / volume
          (air, water) = (1.2, 1000.0)
```

이름과 성을 받아 상대방의 이니셜을 반환하는 또 다른 간단한 함수를 만들어 봅시다.

```{.haskell:hs}
initials :: String -> String -> String
initials firstname lastname = [f] ++ ". " ++ [l] ++ "."
    where (f:_) = firstname
          (l:_) = lastname
```

패턴 매칭을 함수의 매개변수에 직접 적용할 수도 있었습니다(사실 그렇게 하는 것이 더 짧고 명확했을 것입니다). 하지만 `where` 바인딩에서도 가능하다는 점을 보여 주기 위한 예입니다.

`where` 블록에서 상수를 정의했듯이 함수도 정의할 수 있습니다.
고체 물질을 다루는 프로그래밍이라는 주제를 유지하면서 질량과 부피의 쌍으로 이루어진 리스트를 받아 밀도의 리스트를 반환하는 함수를 만들어 봅시다.

```{.haskell:hs}
calcDensities :: (RealFloat a) => [(a, a)] -> [a]
calcDensities xs = [density m v | (m, v) <- xs]
    where density mass volume = mass / volume
```

그게 전부입니다!
이 예에서 `density`을 함수로 도입해야 했던 이유는 함수의 매개변수에서 밀도 하나만 계산할 수 없기 때문입니다.
함수에 전달된 리스트를 조사해야 하며 각 쌍마다 서로 다른 밀도가 있습니다.

`where` 바인딩은 중첩할 수도 있습니다.
함수를 만들고 그 `where` 블록에 보조 함수를 정의한 다음, 그 보조 함수들에도 각각 자신의 `where` 블록에 보조 함수를 만들어 주는 것은 일반적인 관용구입니다.

## 그대로 두세요 (Let it be) {#let-it-be}

`where` 바인딩과 매우 비슷한 것이 `let` 바인딩입니다.
`where` 바인딩은 함수 끝에서 변수에 값을 바인딩할 수 있게 하는 문법 구조이며, 모든 가드를 포함해 함수 전체에서 그 변수를 볼 수 있습니다.
`let` 바인딩을 사용하면 어디에서든 변수에 값을 바인딩할 수 있고, 그 자체가 표현식입니다. 하지만 범위가 매우 국소적이므로 여러 가드에 걸쳐 사용할 수 없습니다.
Haskell에서 값을 이름에 바인딩하는 모든 구조와 마찬가지로 `let` 바인딩도 패턴 매칭에 사용할 수 있습니다.
실제로 동작하는 것을 살펴봅시다!
높이와 반지름으로 원기둥의 겉넓이를 알려 주는 함수를 정의하는 방법입니다:

```{.haskell:hs}
cylinder :: (RealFloat a) => a -> a -> a
cylinder r h =
    let sideArea = 2 * pi * r * h
        topArea = pi * r ^2
    in  sideArea + 2 * topArea
```

![그대로 두세요](assets/images/syntax-in-functions/letitbe.png){.right width=215 height=240}

형태는 `let <bindings> in <expression>`입니다.
`let` 부분에서 정의한 이름은 `in` 부분 뒤의 표현식에서 접근할 수 있습니다.
보았듯이 `where` 바인딩을 사용해서도 이 함수를 정의할 수 있었습니다.
이름들이 역시 한 열에 정렬되어 있다는 점을 보세요.
그렇다면 둘 사이에는 어떤 차이가 있을까요?
지금까지는 `let`가 바인딩을 먼저 두고 사용하는 표현식을 나중에 두는 반면 `where`는 반대라는 것처럼 보입니다.

차이는 `let` 바인딩이 그 자체로 표현식이라는 점입니다.
`where` 바인딩은 단순한 문법 구조입니다.
if 구문을 다루면서 if else 구문은 표현식이고 거의 어디에나 넣을 수 있다고 설명했던 것을 기억하나요?

```{.haskell:ghci}
ghci> [if 5 > 3 then "Woo" else "Boo", if 'a' > 'b' then "Foo" else "Bar"]
["Woo", "Bar"]
ghci> 4 * (if 10 > 5 then 10 else 0) + 2
42
```

`let` 바인딩으로도 그렇게 할 수 있습니다.

```{.haskell:ghci}
ghci> 4 * (let a = 9 in a + 1) + 2
42
```

국소적인 범위에서 함수를 도입하는 데에도 사용할 수 있습니다:

```{.haskell:ghci}
ghci> [let square x = x * x in (square 5, square 3, square 2)]
[(25,9,4)]
```

여러 변수에 값을 바인딩하는 내용을 한 줄로 적으려면 열에 맞춰 정렬할 수 없다는 것이 분명합니다.
그래서 세미콜론으로 구분할 수 있습니다.

```{.haskell:ghci}
ghci> (let a = 100; b = 200; c = 300 in a*b*c, let foo="Hey "; bar = "there!" in foo ++ bar)
(6000000,"Hey there!")
```

마지막 바인딩 뒤에는 세미콜론을 붙일 필요가 없지만 원한다면 붙여도 됩니다.
앞서 말했듯 `let` 바인딩에서도 패턴 매칭을 할 수 있습니다.
튜플을 재빨리 구성 요소로 분해해 이름에 바인딩하는 등의 작업에 매우 유용합니다.

```{.haskell:ghci}
ghci> (let (a,b,c) = (1,2,3) in a+b+c) * 100
600
```

리스트 컴프리헨션 안에 `let` 바인딩을 넣을 수도 있습니다.
앞서 질량-부피 쌍의 리스트로부터 밀도를 계산했던 예를 다시 작성해 봅시다. `where`로 보조 함수를 정의하는 대신 리스트 컴프리헨션 안에 `let`을 사용하겠습니다.

```{.haskell:hs}
calcDensities :: (RealFloat a) => [(a, a)] -> [a]
calcDensities xs = [density | (m, v) <- xs, let density = m / v]
```

리스트 컴프리헨션에 `let`을 포함하는 것은 조건식을 포함하는 것과 매우 비슷합니다. 다만 리스트를 필터링하지 않고 이름에 바인딩할 뿐입니다.
리스트 컴프리헨션 내부에서 `let`으로 정의한 이름들은 출력 함수(`|` 앞부분)와 그 바인딩 뒤에 오는 모든 조건식 및 구간에서 볼 수 있습니다.
따라서 공기 중에 떠오를 밀도만 반환하도록 함수를 작성할 수 있습니다:

```{.haskell:hs}
calcDensities :: (RealFloat a) => [(a, a)] -> [a]
calcDensities xs = [density | (m, v) <- xs, let density = m / v, density < 1.2]
```

`density`이라는 이름을 `(m, v) <- xs` 부분에서 사용할 수 없습니다. `let` 바인딩보다 먼저 나오기 때문입니다.

리스트 컴프리헨션에서 사용할 때 `let` 바인딩의 `in` 부분을 생략했습니다. 그곳에서는 이름의 유효 범위가 이미 정해져 있기 때문입니다.
하지만 조건식에 `let in` 바인딩을 사용하면 그곳에서 정의된 이름은 해당 조건식 안에서만 볼 수 있습니다.
GHCi에서 함수와 상수를 직접 정의할 때도 `in` 부분을 생략할 수 있습니다.
그렇게 하면 그 이름들은 전체 대화형 세션에서 볼 수 있습니다.

```{.haskell:ghci}
ghci> let zoot x y z = x * y + z
ghci> zoot 3 9 2
29
ghci> let boot x y z = x * y + z in boot 3 4 2
14
ghci> boot
<interactive>:1:0: Not in scope: `boot'
```

::: {.hintbox}
**그러지 않아도 됩니다.**

예전에는 GHCi에서 바인딩할 때 `let`을 사용하는 것이 필수였습니다.
조금 불편했죠!
요즘에는 `let`을 생략해도 정확히 같은 결과를 얻을 수 있습니다.
:::

`let` 바인딩이 그렇게 멋지다면 왜 항상 `where` 바인딩 대신 사용하지 않느냐고 묻겠죠?
`let` 바인딩은 표현식이고 범위가 상당히 국소적이므로 여러 가드에 걸쳐 사용할 수 없습니다.
어떤 사람들은 이름들이 사용하는 함수 뒤에 나오기 때문에 `where` 바인딩을 선호합니다.
그렇게 하면 함수 본문이 이름과 타입 선언에 가까워지므로 어떤 사람에게는 더 읽기 쉽습니다.

## Case 표현식 {#case-expressions}

![상자](assets/images/syntax-in-functions/case.png){.right width=185 height=164}

많은 명령형 언어(C, C++, Java 등)에 case 문법이 있습니다. 그런 언어로 프로그래밍해 보았다면 아마 이것이 무엇인지 알 것입니다.
어떤 변수를 가져와 그 변수의 특정 값에 대응하는 코드 블록을 실행하고, 대응할 case를 설정하지 않은 값의 경우에 대비해 모든 경우를 처리하는 코드 블록도 포함하는 것입니다.

Haskell은 그 개념을 가져와 한 단계 발전시킵니다.
이름이 나타내듯 case 표현식은 if else 표현식이나 `let` 바인딩처럼, 바로 표현식입니다.
변수의 가능한 값에 따른 표현식을 평가할 수 있을 뿐 아니라 패턴 매칭도 할 수 있습니다.
흠, 변수를 가져와 패턴 매칭하고 그 값에 따라 코드 일부를 평가한다... 어디에서 이런 이야기를 들어 봤을까요?
맞습니다. 함수 정의의 매개변수에 대한 패턴 매칭입니다!
사실 그것은 case 표현식의 문법적 편의 표현일 뿐입니다.
다음 두 코드는 같은 일을 하며 서로 바꾸어 사용할 수 있습니다:

```{.haskell:hs}
head' :: [a] -> a
head' [] = error "No head for empty lists!"
head' (x:_) = x
```

```{.haskell:hs}
head' :: [a] -> a
head' xs = case xs of [] -> error "No head for empty lists!"
                      (x:_) -> x
```

보았듯이 case 표현식의 문법은 꽤 간단합니다:

```{.haskell:hs}
case expression of pattern -> result
                   pattern -> result
                   pattern -> result
                   ...
```

`expression`을 패턴들과 매칭합니다.
패턴 매칭 동작은 예상한 대로입니다. 표현식과 매칭되는 첫 번째 패턴을 사용합니다.
case 표현식 전체를 끝까지 살펴보았는데도 적절한 패턴을 찾지 못하면 런타임 오류가 발생합니다.

함수 매개변수에 대한 패턴 매칭은 함수를 정의할 때에만 할 수 있지만, case 표현식은 거의 어디에나 사용할 수 있습니다.
예를 들어:

```{.haskell:hs}
describeList :: [a] -> String
describeList xs = "The list is " ++ case xs of [] -> "empty."
                                               [x] -> "a singleton list."
                                               xs -> "a longer list."
```

표현식 한가운데에서 무언가를 패턴 매칭하는 데 유용합니다.
함수 정의에서의 패턴 매칭은 case 표현식의 문법적 편의 표현이므로 이 함수를 다음과 같이 정의할 수도 있었습니다:

```{.haskell:hs}
describeList :: [a] -> String
describeList xs = "The list is " ++ what xs
    where what [] = "empty."
          what [x] = "a singleton list."
          what xs = "a longer list."
```

