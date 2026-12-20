---
chapter: 13
title: "모나드 조금 더"
---

![there are two kinds of people in the world, my friend. those who learn them a haskell and those who have the job of coding java](assets/images/for-a-few-monads-more/clint.png){.right width=189 height=400}

모나드를 사용해 문맥 있는 값을 받아 함수에 적용하는 방법과 `>>=` 또는 `do` 표기법을 사용하면 문맥 처리는 맡겨 둔 채 값 자체에 집중할 수 있음을 보았습니다.

`Maybe` 모나드를 만났고 값에 실패 가능성의 문맥을 추가하는 방식을 보았습니다.
리스트 모나드를 배우고 프로그램에 쉽게 비결정성을 도입할 수 있음을 확인했습니다.
심지어 모나드가 무엇인지 알기 전부터 `IO` 모나드로 작업하는 방법도 배웠습니다!

이번 장에서는 다른 몇 가지 모나드를 배울 것입니다.
온갖 종류의 값을 모나드 값으로 취급할 수 있게 하여 프로그램을 더 명확하게 만드는 방법을 보겠습니다.
모나드를 조금 더 탐구하면 모나드에 대한 직관도 확고해질 것입니다.

탐구할 모나드들은 모두 `mtl` 패키지에 속합니다.
하스켈 패키지는 모듈들의 모음입니다.
`mtl` 패키지는 Haskell Platform에 포함되어 있으므로 아마 이미 가지고 있을 것입니다.
가지고 있는지 확인하려면 명령줄에 `ghc-pkg list`를 입력하세요.
설치된 하스켈 패키지들이 표시되며 그중 하나는 버전 번호가 뒤따르는 `mtl`일 것입니다.

## Writer라고요? 이제 막 알아 가는 중인데요! {#writer}

`Maybe` 모나드와 리스트 모나드, `IO` 모나드를 익혔습니다.
이제 `Writer` 모나드도 장전한 후 어떻게 작동하는지 봅시다!

`Maybe`가 실패 문맥이 추가된 값을 위한 것이고 리스트가 비결정적 값을 위한 것이라면 `Writer` 모나드는 일종의 로그 값 역할을 하는 다른 값이 붙은 값을 위한 것입니다.
`Writer`는 모든 로그 값을 하나의 로그 값으로 결합해 결과에 붙이도록 보장하면서 계산을 수행할 수 있게 합니다.

예를 들어 디버깅을 위해 값에 무슨 일이 일어나고 있는지를 설명하는 문자열을 붙이고 싶을 수 있습니다.
한 무리의 악당 수를 받아 큰 무리인지 아닌지 알려 주는 함수를 생각해 보세요.
아주 간단한 함수입니다.

```{.haskell:hs}
isBigGang :: Int -> Bool
isBigGang x = x > 9
```

이제 `True`나 `False` 값만 주는 대신 무엇을 했는지 알려 주는 로그 문자열도 반환하고 싶으면 어떨까요?
그냥 문자열을 만들어 `Bool`과 함께 반환합니다.

```{.haskell:hs}
isBigGang :: Int -> (Bool, String)
isBigGang x = (x > 9, "Compared gang size to 9.")
```

따라서 이제 `Bool`만 반환하는 대신 첫 성분이 실제 값, 두 번째 성분이 그 값에 수반되는 문자열인 튜플을 반환합니다.
값에 약간의 문맥이 추가되었습니다.
시험해 봅시다.

```{.haskell:hs}
ghci> isBigGang 3
(False,"Compared gang size to 9.")
ghci> isBigGang 30
(True,"Compared gang size to 9.")
```

![when you have to poop, poop, don't talk](assets/images/for-a-few-monads-more/tuco.png){.left width=196 height=280}

지금까지는 좋습니다.
`isBigGang`는 일반 값을 받아 문맥 있는 값을 반환합니다.
방금 보았듯 일반 값을 전달하는 데는 문제가 없습니다.
그렇다면 `(3, "Smallish gang.")`처럼 로그 문자열이 이미 붙은 값이 있는데 이를 `isBigGang`에 전달하려면 어떨까요?
또다시 이런 질문에 직면하는 것 같습니다. 일반 값을 받아 문맥 있는 값을 반환하는 함수가 있다면 문맥 있는 값을 받아 어떻게 함수에 전달할까요?

`Maybe` 모나드를 탐구할 때 `applyMaybe` 함수를 만들었습니다. `Maybe a` 값과 `a -> Maybe b` 타입 함수를 받아 함수가 `Maybe a`가 아닌 일반 `a`를 받는데도 `Maybe a` 값을 함수에 전달했습니다.
`Maybe a` 값에는 실패 가능성이 있다는 문맥을 고려하여 그렇게 했습니다.
하지만 `a -> Maybe b` 함수 안에서는 그 값을 그냥 일반 값처럼 다룰 수 있었습니다. `applyMaybe`(나중에 `>>=`가 되었습니다)가 `Nothing` 값인지 `Just` 값인지 확인하는 일을 맡았기 때문입니다.

같은 맥락에서 로그가 붙은 값, 즉 `(a,String)` 값과 `a -> (b,String)` 타입 함수를 받아 그 값을 함수에 전달하는 함수를 만듭시다.
`applyLog`라고 부르겠습니다.
하지만 `(a,String)` 값에는 실패 가능성의 문맥이 아니라 추가 로그 값의 문맥이 있으므로 `applyLog`는 원래 값의 로그가 손실되지 않고 함수 결과 값의 로그와 합쳐지도록 할 것입니다.
`applyLog`의 구현입니다.

```{.haskell:hs}
applyLog :: (a,String) -> (a -> (b,String)) -> (b,String)
applyLog (x,log) f = let (y,newLog) = f x in (y,log ++ newLog)
```
문맥 있는 값이 있고 함수에 전달하고 싶다면 보통 실제 값과 문맥을 분리한 다음 값에 함수를 적용하고 문맥이 처리되도록 합니다.
`Maybe` 모나드에서는 값이 `Just x`인지 검사하고 맞으면 `x`를 꺼내 함수를 적용했습니다.
이 경우에는 한 성분이 값이고 다른 성분이 로그인 쌍을 다루므로 실제 값을 찾기 아주 쉽습니다.
먼저 값인 `x`를 꺼내 함수 `f`를 적용합니다.
`(y,newLog)` 쌍을 얻으며 `y`는 새 결과이고 `newLog`는 새 로그입니다.
그러나 그것을 결과로 반환하면 기존 로그 값이 결과에 포함되지 않으므로 `(y,log ++ newLog)` 쌍을 반환합니다.
`++`를 사용해 기존 로그에 새 로그를 덧붙입니다.

`applyLog`가 동작하는 모습입니다.

```{.haskell:hs}
ghci> (3, "Smallish gang.") `applyLog` isBigGang
(False,"Smallish gang.Compared gang size to 9")
ghci> (30, "A freaking platoon.") `applyLog` isBigGang
(True,"A freaking platoon.Compared gang size to 9")
```

결과는 전과 비슷하지만 이제 무리의 인원수에 수반되는 로그가 있었고 그 로그가 결과 로그에 포함되었습니다.
`applyLog`를 사용하는 몇 가지 예를 더 보겠습니다.

```{.haskell:hs}
ghci> ("Tobin","Got outlaw name.") `applyLog` (\x -> (length x, "Applied length."))
(5,"Got outlaw name.Applied length.")
ghci> ("Bathcat","Got outlaw name.") `applyLog` (\x -> (length x, "Applied length"))
(7,"Got outlaw name.Applied length")
```

람다 내부에서 `x`는 튜플이 아니라 일반 문자열일 뿐이며 `applyLog`가 로그를 연결하는 일을 처리하는 것을 보세요.

### 모노이드가 구조에 나서다 

::: {.hintbox}
이 시점에서는 [monoids](functors-applicative-functors-and-monoids.html#monoids)(모노이드)가 무엇인지 확실히 알아 두세요!
건배.
:::

현재 `applyLog`는 `(a,String)` 타입 값을 받지만 로그가 반드시 `String`이어야 하는 이유가 있을까요?
`++`로 로그를 연결하므로 문자 리스트만 아니라 어떤 종류의 리스트에서도 작동하지 않을까요?
물론입니다.
타입을 다음과 같이 바꿀 수 있습니다.

```{.haskell:hs}
applyLog :: (a,[c]) -> (a -> (b,[c])) -> (b,[c])
```

이제 로그는 리스트입니다.
원래 리스트와 함수가 반환한 리스트에 담긴 값들의 타입이 같아야 합니다. 그렇지 않으면 `++`로 둘을 연결할 수 없기 때문입니다.

바이트 문자열에도 동작할까요?
그러지 않을 이유가 없습니다.
그러나 지금의 타입은 리스트에서만 작동합니다.
바이트 문자열을 위한 별도의 `applyLog`를 만들어야 할 것 같습니다.
하지만 잠깐!
리스트와 바이트 문자열은 모두 모노이드입니다.
따라서 둘 다 `Monoid` 타입 클래스의 인스턴스이고 이는 `<>` 함수를 구현한다는 뜻입니다.
리스트와 바이트 문자열 모두 `<>`는 연결하는 연산입니다.
보세요.

```{.haskell:hs}
ghci> [1,2,3] <> [4,5,6]
[1,2,3,4,5,6]
ghci> B.pack [99,104,105] <> B.pack [104,117,97,104,117,97]
Chunk "chi" (Chunk "huahua" Empty)
```

멋집니다!
이제 우리 `applyLog`는 모든 모노이드에 작동할 수 있습니다.
이를 반영해 타입뿐 아니라 구현도 바꿔야 합니다. `++`를 `<>`로 바꿔야 하니까요.

```{.haskell:hs}
applyLog :: (Monoid m) => (a,m) -> (a -> (b,m)) -> (b,m)
applyLog (x,log) f = let (y,newLog) = f x in (y,log <> newLog)
```
수반되는 값이 이제 어떤 모노이드 값이든 될 수 있으므로 튜플을 값과 로그로 생각할 필요가 없습니다. 이제 수반되는 모노이드 값과 함께 있는 값으로 생각할 수 있습니다.
예를 들어 물품 이름과 모노이드 값인 물품 가격을 담은 튜플을 가질 수 있습니다.
물품을 다룰 때 가격들이 더해지도록 `Sum` newtype을 쓰기만 하면 됩니다.
카우보이 음식에 음료를 추가하는 함수가 여기 있습니다.

```{.haskell:hs}
import Data.Monoid

type Food = String
type Price = Sum Int

addDrink :: Food -> (Food,Price)
addDrink "beans" = ("milk", Sum 25)
addDrink "jerky" = ("whiskey", Sum 99)
addDrink _ = ("beer", Sum 30)
```

문자열로 음식을 나타내고 `Sum` `newtype` 래퍼에 담긴 `Int`로 가격이 몇 센트인지 추적합니다.
다시 기억하자면 `Sum`로 `<>` 연산을 하면 감싸진 값들이 서로 더해집니다.

```{.haskell:hs}
ghci> Sum 3 <> Sum 9
Sum {getSum = 12}
```

`addDrink` 함수는 꽤 간단합니다.
콩을 먹고 있으면 `"milk"`와 `Sum 25`, 즉 `Sum`로 감싼 25센트를 반환합니다.
육포를 먹으면 위스키를 마시고 다른 음식을 먹으면 맥주를 마십니다.
음식에 그냥 이 함수를 적용하는 것은 지금은 그리 흥미롭지 않지만 `applyLog`를 사용해 가격이 붙은 음식을 이 함수에 전달하는 것은 흥미롭습니다.

```{.haskell:hs}
ghci> ("beans", Sum 10) `applyLog` addDrink
("milk",Sum {getSum = 35})
ghci> ("jerky", Sum 25) `applyLog` addDrink
("whiskey",Sum {getSum = 124})
ghci> ("dogmeat", Sum 5) `applyLog` addDrink
("beer",Sum {getSum = 35})
```

우유는 `25`센트인데 `10`센트인 콩과 함께 먹으면 결국 `35`센트를 지불합니다.
붙은 값이 반드시 로그일 필요가 없고 어떤 모노이드 값이든 될 수 있으며 그러한 두 값을 어떻게 결합할지는 모노이드에 따라 달라짐이 분명해졌습니다.
로그를 다룰 때는 연결했지만 이제 숫자들을 더합니다.

`addDrink`가 반환하는 값은 `(Food,Price)` 타입 튜플이므로 그 결과를 다시 `addDrink`에 전달해 음료와 함께 무엇을 마셔야 하는지, 그리고 가격이 얼마인지 알려 주게 할 수 있습니다.
시험해 봅시다.

```{.haskell:hs}
ghci> ("dogmeat", Sum 5) `applyLog` addDrink `applyLog` addDrink
("beer",Sum {getSum = 65})
```

개고기에 음료를 추가하면 맥주와 추가 `30`센트가 결과로 나오므로 `("beer", Sum 35)`입니다.
`applyLog`를 이용해 그것을 `addDrink`에 전달하면 맥주 한 잔을 더 얻고 결과는 `("beer", Sum 65)`입니다.

### Writer 타입 

모노이드가 붙은 값이 모나드 값처럼 동작함을 보았으니 그런 값들의 타입에 대한 `Monad` 인스턴스를 살펴봅시다.
`Control.Monad.Writer` 모듈은 `Writer w a` 타입과 그 `Monad` 인스턴스 및 이 타입의 값을 다루는 유용한 함수들을 내보냅니다.

먼저 타입 자체를 살펴봅시다.
값에 모노이드를 붙이기 위해 튜플에 함께 넣기만 하면 됩니다.
`Writer w a` 타입은 이를 위한 `newtype` 래퍼일 뿐입니다.
정의는 아주 간단합니다.

```{.haskell:hs}
newtype Writer w a = Writer { runWriter :: (a, w) }
```

`Monad`의 인스턴스가 될 수 있도록, 그리고 일반 튜플과 타입이 별개가 되도록 `newtype`로 감쌉니다.
`a` 타입 매개변수는 값의 타입을, `w` 타입 매개변수는 붙은 모노이드 값의 타입을 나타냅니다.

`Monad` 인스턴스는 다음과 같이 정의됩니다.

```{.haskell:hs}
instance (Monoid w) => Monad (Writer w) where
    return x = Writer (x, mempty)
    (Writer (x,v)) >>= f = let (Writer (y, v')) = f x in Writer (y, v <> v')
```

![when you have to poop, poop, don't talk](assets/images/for-a-few-monads-more/angeleyes.png){.right width=383 height=248}

먼저 `>>=`를 살펴봅시다.
구현은 본질적으로 `applyLog`와 같지만 이제 튜플이 `Writer` `newtype`로 감싸져 있으므로 패턴 매칭할 때 풀어야 합니다.
값 `x`를 받아 함수 `f`를 적용합니다.
`Writer w a` 값을 얻고 `let` 표현식으로 패턴 매칭합니다.
새 결과로 `y`를 제시하고 `<>`로 기존 모노이드 값과 새로운 것을 결합합니다.
그것을 결과값과 함께 튜플에 넣고 `Writer` 생성자로 감싸 결과가 감싸지 않은 튜플이 아닌 `Writer` 값이 되도록 합니다.

그러면 `return`은 어떨까요?
값을 받아 여전히 그 값을 결과로 제시하는 최소한의 기본 문맥에 넣어야 합니다.
`Writer` 값에 대해 그런 문맥은 무엇일까요?
수반되는 모노이드 값이 다른 모노이드 값에 가능한 한 적은 영향을 주기를 원한다면 `mempty`를 사용하는 것이 말이 됩니다.
`mempty`는 `""`, `Sum 0`, 빈 바이트 문자열 등의 모노이드 항등원 값을 제시하는 데 사용됩니다.
`mempty`와 다른 모노이드 값 사이에 `<>`를 사용하면 언제나 결과는 다른 모노이드 값입니다.
따라서 `return`을 사용해 `Writer` 값을 만들고 `>>=`로 함수에 전달하면 결과 모노이드 값은 함수가 반환하는 것뿐입니다.
숫자 `3`에 `return`을 여러 번 사용하되 매번 다른 모노이드와 짝지어 봅시다.

```{.haskell:hs}
ghci> runWriter (return 3 :: Writer String Int)
(3,"")
ghci> runWriter (return 3 :: Writer (Sum Int) Int)
(3,Sum {getSum = 0})
ghci> runWriter (return 3 :: Writer (Product Int) Int)
(3,Product {getProduct = 1})
```

`Writer`에는 `Show` 인스턴스가 없으므로 `runWriter`를 사용하여 `Writer` 값을 표시할 수 있는 일반 튜플로 변환해야 했습니다.
`String`의 경우 모노이드 값은 빈 문자열입니다.
`Sum`의 경우 `0`입니다. 무언가에 0을 더해도 그대로이기 때문입니다.
`Product`의 항등원은 `1`입니다.

`Writer` 인스턴스에는 `fail`의 구현이 없으므로 `do` 표기법에서 패턴 매칭에 실패하면 `error`가 호출됩니다.

### Writer에 do 표기법 사용하기 

`Monad` 인스턴스가 있으므로 `Writer` 값에 대해 `do` 표기법을 자유롭게 사용할 수 있습니다.
`Writer` 값이 여러 개 있고 그것들을 다루고 싶을 때 편리합니다.
다른 모나드에서처럼 일반 값으로 취급할 수 있고 문맥은 대신 처리됩니다.
이 경우 모든 붙어 있는 모노이드 값이 `<>`로 결합되어 최종 결과에 반영됩니다.
`Writer`에서 `do` 표기법으로 두 숫자를 곱하는 간단한 예입니다.

```{.haskell:hs}
import Control.Monad.Writer

logNumber :: Int -> Writer [String] Int
logNumber x = Writer (x, ["Got number: " ++ show x])

multWithLog :: Writer [String] Int
multWithLog = do
    a <- logNumber 3
    b <- logNumber 5
    return (a*b)
```

`logNumber`는 숫자를 받아 `Writer` 값으로 만듭니다.
모노이드에는 문자열 리스트를 사용하며 숫자를 갖고 있다는 것을 말하는 원소 하나인 리스트를 숫자에 붙입니다.
`multWithLog`는 `3`과 `5`를 곱하고 붙어 있던 로그들이 최종 로그에 포함되도록 보장하는 `Writer` 값입니다.
`return`을 사용해 `a*b`를 결과로 제시합니다.
`return`은 무언가를 받아 최소 문맥에 넣기만 하므로 로그에 아무것도 추가하지 않을 것이라고 확신할 수 있습니다.
실행하면 다음을 봅니다.

```{.haskell:hs}
ghci> runWriter multWithLog
(15,["Got number: 3","Got number: 5"])
```

가끔 특정 지점에 어떤 모노이드 값이 포함되기를 원합니다.
이를 위해 `tell` 함수가 유용합니다.
`MonadWriter` 타입 클래스의 일부이며 `Writer`의 경우 `["This is going on"]` 같은 모노이드 값을 받아 가짜 값 `()`을 결과로 제시하지만 원하는 모노이드 값이 붙은 `Writer` 값을 만듭니다.
결과가 `()`인 모나드 값은 변수에 바인딩하지 않습니다.
추가 보고를 포함한 `multWithLog`입니다.

```{.haskell:hs}
multWithLog :: Writer [String] Int
multWithLog = do
    a <- logNumber 3
    b <- logNumber 5
    tell ["Gonna multiply these two"]
    return (a*b)
```

`return (a*b)`가 마지막 줄이라는 것이 중요합니다. `do` 표현식의 마지막 줄 결과가 전체 `do` 표현식의 결과이기 때문입니다.
`tell`를 마지막 줄에 놓았다면 `()`이 이 `do` 표현식의 결과였을 것입니다.
곱셈 결과를 잃어버릴 것입니다.
그러나 로그는 같을 것입니다.
실제 동작은 다음과 같습니다.

```{.haskell:hs}
ghci> runWriter multWithLog
(15,["Got number: 3","Got number: 5","Gonna multiply these two"])
```

### 프로그램에 로깅 추가하기 

유클리드 알고리즘은 두 숫자를 받아 최대공약수를 계산하는 알고리즘입니다.
즉 둘 모두를 나누는 가장 큰 숫자입니다.
하스켈에는 이 일을 정확히 수행하는 `gcd` 함수가 이미 있지만 직접 구현하고 로깅 능력도 갖추게 합시다.
일반 알고리즘은 다음과 같습니다.

```{.haskell:hs}
gcd' :: Int -> Int -> Int
gcd' a b
    | b == 0    = a
    | otherwise = gcd' b (a `mod` b)
```

알고리즘은 매우 간단합니다.
먼저 두 번째 숫자가 0인지 검사합니다.
그렇다면 결과는 첫 번째 숫자입니다.
그렇지 않다면 결과는 두 번째 숫자와 첫 번째 숫자를 두 번째 숫자로 나눈 나머지의 최대공약수입니다.
예를 들어 8과 3의 최대공약수를 알고 싶다면 설명한 알고리즘을 따르면 됩니다.
3은 0이 아니므로 3과 2의 최대공약수를 구해야 합니다(8을 3으로 나눈 나머지는 2입니다).
다음으로 3과 2의 최대공약수를 구합니다.
2도 여전히 0이 아니므로 이제 2와 1을 얻습니다.
두 번째 숫자가 0이 아니므로 1과 0으로 알고리즘을 다시 실행합니다. 2를 1로 나눈 나머지가 0이기 때문입니다.
마침내 두 번째 숫자가 이제 0이므로 최종 결과는 1입니다.
코드가 같은 결과를 내는지 봅시다.

```{.haskell:hs}
ghci> gcd' 8 3
1
```

그렇습니다.
아주 좋습니다!
이제 결과에 문맥을 붙이려고 하며 그 문맥은 로그 역할을 하는 모노이드 값입니다.
전처럼 문자열 리스트를 모노이드로 사용합니다.
따라서 새 `gcd'` 함수의 타입은 다음과 같아야 합니다.

```{.haskell:hs}
gcd' :: Int -> Int -> Writer [String] Int
```

이제 함수에 로그 값을 갖추게 하기만 하면 됩니다.
코드는 다음과 같습니다.

```{.haskell:hs}
import Control.Monad.Writer

gcd' :: Int -> Int -> Writer [String] Int
gcd' a b
    | b == 0 = do
        tell ["Finished with " ++ show a]
        return a
    | otherwise = do
        tell [show a ++ " mod " ++ show b ++ " = " ++ show (a `mod` b)]
        gcd' b (a `mod` b)
```

이 함수는 두 일반 `Int` 값을 받아 `Writer [String] Int`를 반환합니다. 즉 로그 문맥을 가진 `Int`입니다.
`b`가 `0`인 경우 그냥 `a`를 결과로 주는 대신 `do` 표현식으로 `Writer` 값을 결과로 구성합니다.
먼저 `tell`로 끝났다고 보고하고 `return`으로 `do` 표현식의 결과로 `a`를 제시합니다.
이 `do` 표현식 대신 다음처럼 쓸 수도 있었습니다.

```{.haskell:hs}
Writer (a, ["Finished with " ++ show a])
```

그러나 `do` 표현식이 읽기 더 쉽다고 생각합니다.
다음은 `b`가 `0`이 아닌 경우입니다.
이 경우 `a`를 `b`로 나눈 나머지를 알아내기 위해 `mod`를 사용한다고 로그에 기록합니다.
그다음 `do` 표현식의 두 번째 줄에서는 그냥 `gcd'`를 재귀 호출합니다.
이제 `gcd'`는 최종적으로 `Writer` 값을 반환하므로 ``gcd' b (a `mod` b)``가 `do` 표현식의 한 줄인 것은 완전히 타당합니다.

새 `gcd'`의 실행을 손으로 추적해 로그들이 어떻게 이어 붙는지 보는 것도 유용할 수 있지만 큰 그림을 보며 문맥을 가진 값들로 생각하고 그로부터 최종 결과가 무엇일지 통찰을 얻는 편이 더 유익하다고 생각합니다.

새 `gcd'`를 시험해 봅시다.
결과는 `Writer [String] Int` 값이며 `newtype`에서 풀어내면 튜플을 얻습니다.
튜플의 첫 부분은 결과입니다.
괜찮은지 봅시다.

```{.haskell:hs}
ghci> fst $ runWriter (gcd' 8 3)
1
```

좋습니다!
이제 로그는 어떨까요?
로그는 문자열 리스트이므로 `mapM_ putStrLn`를 이용해 그 문자열들을 화면에 출력합시다.

```{.haskell:hs}
ghci> mapM_ putStrLn $ snd $ runWriter (gcd' 8 3)
8 mod 3 = 2
3 mod 2 = 1
2 mod 1 = 0
Finished with 1
```

일반 값을 모나드 값으로 바꾸고 `Writer`의 `>>=` 구현이 로그를 대신 처리하도록 하여 일반 알고리즘을 진행하면서 자신의 작업을 보고하는 알고리즘으로 바꿀 수 있었다는 것이 멋지다고 생각합니다.
거의 모든 함수에 로깅 메커니즘을 추가할 수 있습니다.
원하는 곳에서 일반 값을 `Writer` 값으로 대체하고 일반 함수 적용을 `>>=`(또는 가독성이 높아지면 `do` 표현식)로 바꾸면 됩니다.

### 비효율적인 리스트 구성 

`Writer` 모나드를 사용할 때는 무슨 모노이드를 사용할지 주의해야 합니다. 리스트를 사용하면 아주 느려질 때가 있기 때문입니다.
리스트는 `<>`에 `++`를 사용하고 아주 긴 리스트 끝에 `++`로 무언가를 추가하는 것은 느리기 때문입니다.

우리 `gcd'` 함수에서 로그 기록은 빠릅니다. 리스트 연결이 결국 다음과 같은 모습이기 때문입니다.

```{.haskell:hs}
a ++ (b ++ (c ++ (d ++ (e ++ f))))
```

리스트는 왼쪽에서 오른쪽으로 구성되는 데이터 구조입니다. 먼저 리스트의 왼쪽 부분을 완전히 구성한 후 오른쪽에 더 긴 리스트를 추가하므로 효율적입니다.
그러나 주의하지 않으면 `Writer` 모나드를 사용하여 다음과 같은 리스트 연결을 만들어 낼 수 있습니다.

```{.haskell:hs}
((((a ++ b) ++ c) ++ d) ++ e) ++ f
```

오른쪽이 아니라 왼쪽으로 결합합니다.
오른쪽 부분을 왼쪽 부분에 추가하고 싶을 때마다 왼쪽 부분을 처음부터 다시 구성해야 하므로 비효율적입니다!

다음 함수는 `gcd'`처럼 작동하지만 작업을 역순으로 기록합니다.
먼저 나머지 절차의 로그를 생성하고 그다음 현재 단계를 로그 끝에 추가합니다.

```{.haskell:hs}
import Control.Monad.Writer

gcdReverse :: Int -> Int -> Writer [String] Int
gcdReverse a b
    | b == 0 = do
        tell ["Finished with " ++ show a]
        return a
    | otherwise = do
        result <- gcdReverse b (a `mod` b)
        tell [show a ++ " mod " ++ show b ++ " = " ++ show (a `mod` b)]
        return result
```

먼저 재귀를 수행하고 결과값을 `result`에 바인딩합니다.
그런 다음 로그에 현재 단계를 추가하지만 현재 단계는 재귀로 생성된 로그의 끝에 추가됩니다.
마지막으로 재귀의 결과를 최종 결과로 제시합니다.
동작하는 모습입니다.

```{.haskell:hs}
ghci> mapM_ putStrLn $ snd $ runWriter (gcdReverse 8 3)
Finished with 1
2 mod 1 = 0
3 mod 2 = 1
8 mod 3 = 2
```

`++` 사용이 오른쪽 대신 왼쪽으로 결합되므로 비효율적입니다.

### 차이 리스트(Difference lists) 

![cactuses](assets/images/for-a-few-monads-more/cactus.png){.left width=147 height=300}

이런 방식으로 반복해서 연결하면 리스트가 비효율적일 수 있으므로 항상 효율적인 연결을 지원하는 데이터 구조를 사용하는 것이 좋습니다.
그러한 데이터 구조 가운데 하나는 차이 리스트입니다.
차이 리스트는 리스트와 비슷하지만 일반 리스트가 아니라 리스트를 받아 그 앞에 다른 리스트를 붙이는 함수입니다.
`[1,2,3]` 같은 리스트와 동등한 차이 리스트는 함수 `\xs -> [1,2,3] ++ xs`일 것입니다.
일반 빈 리스트는 `[]`인 반면 빈 차이 리스트는 함수 `\xs -> [] ++ xs`입니다.

차이 리스트의 멋진 점은 효율적인 연결을 지원한다는 것입니다.
`++`로 두 일반 리스트를 연결하면 `++` 왼쪽의 리스트 끝까지 걸어간 뒤 거기에 다른 리스트를 붙여야 합니다.
그러나 차이 리스트 접근법으로 리스트를 함수로 표현하면 어떨까요?
그러면 두 차이 리스트의 연결은 다음처럼 수행할 수 있습니다.

```{.haskell:hs}
f `append` g = \xs -> f (g xs)
```

`f`과 `g`는 리스트를 받아 앞에 무언가를 붙이는 함수임을 기억하세요.
예를 들어 `f`가 함수 `("dog"++)`(`\xs -> "dog" ++ xs`를 쓰는 또 다른 방법)이고 `g`가 함수 `("meat"++)`이라면 ``f `append` g``는 다음과 동등한 새 함수를 만듭니다.

```{.haskell:hs}
\xs -> "dog" ++ ("meat" ++ xs)
```

어떤 리스트에 한 차이 리스트를 먼저 적용하고 그다음 다른 차이 리스트를 적용하는 새 함수를 만들어 두 차이 리스트를 연결했습니다.

차이 리스트에 모노이드 인스턴스를 쉽게 부여할 수 있도록 `newtype` 래퍼를 만듭시다.

```{.haskell:hs}
newtype DiffList a = DiffList { getDiffList :: [a] -> [a] }
```

감싸는 타입은 `[a] -> [a]`입니다. 차이 리스트는 리스트를 받아 또 다른 리스트를 반환하는 함수일 뿐이기 때문입니다.
일반 리스트를 차이 리스트로 또는 그 반대로 변환하기는 쉽습니다.

```{.haskell:hs}
toDiffList :: [a] -> DiffList a
toDiffList xs = DiffList (xs++)

fromDiffList :: DiffList a -> [a]
fromDiffList (DiffList f) = f []
```

일반 리스트를 차이 리스트로 만들려면 앞에서 했던 대로 다른 리스트 앞에 붙이는 함수로 만들기만 하면 됩니다.
차이 리스트는 다른 리스트 앞에 무언가를 붙이는 함수이므로 그 무언가만 원한다면 함수를 빈 리스트에 적용하면 됩니다!

`Monoid` 인스턴스입니다.

```{.haskell:hs}
instance Monoid (DiffList a) where
    mempty = DiffList (\xs -> [] ++ xs)
    (DiffList f) <> (DiffList g) = DiffList (\xs -> f (g xs))
```

리스트에 대해 `mempty`는 그냥 `id` 함수이고 `<>`는 실제로 함수 합성인 것을 주목하세요.
작동하는지 봅시다.

```{.haskell:hs}
ghci> fromDiffList (toDiffList [1,2,3,4] <> toDiffList [1,2,3])
[1,2,3,4,1,2,3]
```

완벽합니다!
이제 `gcdReverse` 함수가 일반 리스트 대신 차이 리스트를 사용하도록 하여 효율성을 높일 수 있습니다.

```{.haskell:hs}
import Control.Monad.Writer

gcd' :: Int -> Int -> Writer (DiffList String) Int
gcd' a b
    | b == 0 = do
        tell (toDiffList ["Finished with " ++ show a])
        return a
    | otherwise = do
        result <- gcd' b (a `mod` b)
        tell (toDiffList [show a ++ " mod " ++ show b ++ " = " ++ show (a `mod` b)])
        return result
```

모노이드 타입을 `[String]`에서 `DiffList String`로 바꾸고 `tell`을 사용할 때 `toDiffList`로 일반 리스트를 차이 리스트로 변환하기만 하면 되었습니다.
로그가 올바르게 조립되는지 봅시다.

```{.haskell:hs}
ghci> mapM_ putStrLn . fromDiffList . snd . runWriter $ gcdReverse 110 34
Finished with 2
8 mod 2 = 0
34 mod 8 = 2
110 mod 34 = 8
```

`gcdReverse 110 34`을 수행하고 `runWriter`로 `newtype`에서 풀어낸 뒤 `snd`를 적용해 로그만 얻고 `fromDiffList`를 적용해 일반 리스트로 변환하고 마지막으로 항목들을 화면에 출력합니다.

### 성능 비교 

차이 리스트가 성능을 얼마나 향상시킬 수 있는지 감을 잡기 위해 어떤 숫자부터 0까지 카운트다운하지만 `gcdReverse`처럼 로그를 역순으로 생성하여 실제 로그의 숫자는 올라가는 이 함수를 생각해 보세요.

```{.haskell:hs}
finalCountDown :: Int -> Writer (DiffList String) ()
finalCountDown 0 = do
    tell (toDiffList ["0"])
finalCountDown x = do
    finalCountDown (x-1)
    tell (toDiffList [show x])
```

`0`을 주면 그냥 로그에 기록합니다.
그 외 숫자의 경우 먼저 바로 전 숫자부터 `0`까지 카운트다운한 뒤 해당 숫자를 로그에 덧붙입니다.
따라서 `finalCountDown`을 `100`에 적용하면 문자열 `"100"`가 로그의 맨 마지막에 옵니다.

어쨌든 이 함수를 GHCi에 불러와 `500000` 같은 큰 수에 적용하면 `0`부터 빠르게 숫자를 세기 시작하는 것을 볼 수 있습니다.

```{.haskell:hs}
ghci> mapM_ putStrLn . fromDiffList . snd . runWriter $ finalCountDown 500000
0
1
2
...
```

그러나 차이 리스트 대신 일반 리스트를 사용하도록 다음과 같이 바꾸면요.

```{.haskell:hs}
finalCountDown :: Int -> Writer [String] ()
finalCountDown 0 = do
    tell ["0"]
finalCountDown x = do
    finalCountDown (x-1)
    tell [show x]
```

그런 다음 GHCi에 숫자 세기를 시작하라고 하면요.

```{.haskell:hs}
ghci> mapM_ putStrLn . snd . runWriter $ finalCountDown 500000
```

숫자를 세는 속도가 정말 느리다는 것을 보게 됩니다.

물론 이것은 프로그램의 속도를 시험하는 적절하고 과학적인 방법은 아니지만 이 경우 차이 리스트는 즉시 결과를 생성하기 시작하는 반면 일반 리스트는 무척 오래 걸린다는 것을 볼 수 있었습니다.

아, 그런데 Europe의 Final Countdown이라는 노래가 이제 머릿속을 맴돌겠군요.
즐기세요!

## Reader라고요? 으, 또 그 농담은 그만하세요. {#reader}

![bang youre dead](assets/images/for-a-few-monads-more/revolver.png){.left width=280 height=106}

[chapter about applicatives](functors-applicative-functors-and-monoids.html)(애플리케이티브에 관한 장)에서 함수 타입 `(->) r`가 `Functor`의 인스턴스임을 보았습니다.
함수 `g`에 함수 `f`를 매핑하면 `g`와 같은 것을 받아 그것에 `g`를 적용하고 그 결과에 `f`를 적용하는 함수를 만듭니다.
기본적으로 `g`와 같지만 결과를 반환하기 전에 그 결과에 `f`도 적용하는 새 함수를 만듭니다.
예를 들어요.

```{.haskell:hs}
ghci> let f = (*5)
ghci> let g = (+3)
ghci> (fmap f g) 8
55
```

함수가 애플리케이티브 펑터라는 점도 보았습니다.
함수들의 최종 결과를 이미 가진 것처럼 다룰 수 있게 해 줍니다.
다음은 예입니다.

```{.haskell:hs}
ghci> let f = (+) <$> (*2) <*> (+10)
ghci> f 3
19
```

표현식 `(+) <$> (*2) <*> (+10)`은 숫자를 받아 그 숫자를 `(*2)` 및 `(+10)`에 주고 결과들을 더하는 함수를 만듭니다.
예를 들어 이 함수를 `3`에 적용하면 `(*2)`와 `(+10)` 모두를 `3`에 적용해 `6`과 `13`을 얻습니다.
그런 다음 `(+)`를 `6`과 `13`으로 호출하고 결과는 `19`입니다.

함수 타입 `(->) r`는 펑터와 애플리케이티브 펑터일 뿐 아니라 모나드이기도 합니다.
지금까지 만난 다른 모나드 값처럼 함수도 문맥 있는 값으로 간주할 수 있습니다.
함수의 문맥은 값이 아직 존재하지 않으며 결과값을 얻으려면 함수를 무언가에 적용해야 한다는 것입니다.

함수가 펑터와 애플리케이티브 펑터로서 어떻게 동작하는지 이미 익숙하므로 바로 들어가 `Monad` 인스턴스의 모습을 봅시다.
`Control.Monad.Instances`에 있으며 대략 다음과 같습니다.

```{.haskell:hs}
instance Monad ((->) r) where
    return x = \_ -> x
    h >>= f = \w -> f (h w) w
```

함수에 대해 `pure`가 어떻게 구현되는지 이미 보았고 `return`은 거의 `pure`와 같은 것입니다.
값을 받아 항상 그 값을 결과로 갖는 최소 문맥에 넣습니다.
그리고 항상 특정 값을 결과로 갖는 함수를 만드는 유일한 방법은 매개변수를 완전히 무시하도록 만드는 것입니다.

`>>=`의 구현은 조금 난해해 보이지만 사실 그렇지 않습니다.
`>>=`로 모나드 값을 함수에 전달하면 결과는 항상 모나드 값입니다.
따라서 이 경우 함수를 다른 함수에 전달하면 결과 또한 함수입니다.
그래서 결과가 람다로 시작합니다.
지금까지 `>>=`의 구현은 항상 어떻게든 모나드 값에서 결과를 분리한 다음 그 결과에 함수 `f`를 적용했습니다.
여기서도 같은 일이 일어납니다.
함수에서 결과를 얻으려면 무언가에 적용해야 하므로 여기서 `(h w)`로 함수의 결과를 얻고 그 결과에 `f`를 적용합니다.
`f`는 모나드 값을 반환하며 우리 경우에는 함수이므로 거기에도 `w`를 적용합니다.

이 시점에서 `>>=`가 어떻게 작동하는지 이해하지 못하더라도 걱정하지 마세요. 예를 통해 이것이 정말 단순한 모나드임을 보겠습니다.
이 모나드를 활용한 `do` 표현식입니다.

```{.haskell:hs}
import Control.Monad.Instances

addStuff :: Int -> Int
addStuff = do
    a <- (*2)
    b <- (+10)
    return (a+b)
```

이것은 앞서 작성한 애플리케이티브 표현식과 같지만 이제 함수가 모나드라는 점에 의존합니다.
`do` 표현식은 항상 모나드 값이 결과이며 이것도 다르지 않습니다.
이 모나드 값의 결과는 함수입니다.
여기서는 숫자를 받고 그 숫자에 `(*2)`를 적용하며 그 결과는 `a`가 됩니다.
`(*2)`를 적용한 것과 같은 숫자에 `(+10)`을 적용하고 그 결과는 `b`가 됩니다.
`return`은 다른 모나드에서와 마찬가지로 어떤 결과를 제시하는 모나드 값을 만드는 것 외의 효과는 없습니다.
이는 `a+b`를 이 함수의 결과로 제시합니다.
시험하면 이전과 같은 결과를 얻습니다.

```{.haskell:hs}
ghci> addStuff 3
19
```

이 경우 `(*2)`과 `(+10)` 모두 숫자 `3`에 적용됩니다.
`return (a+b)`도 적용되지만 숫자를 무시하고 항상 `a+b`를 결과로 제시합니다.
이 때문에 함수 모나드를 리더(Reader) 모나드라고도 부릅니다.
모든 함수가 공통 원천에서 읽습니다.
이를 더욱 잘 보여 주기 위해 `addStuff`를 다음과 같이 다시 쓸 수 있습니다.

```{.haskell:hs}
addStuff :: Int -> Int
addStuff x = let
    a = (*2) x
    b = (+10) x
    in a+b
```

리더 모나드는 함수를 문맥 있는 값으로 취급하게 해 줍니다.
함수들이 반환할 값을 이미 아는 것처럼 행동할 수 있습니다.
함수들을 하나의 함수로 연결하고 그 함수의 매개변수를 연결된 모든 함수에 제공함으로써 이 일을 합니다.
따라서 모두 매개변수 하나가 부족하며 결국 같은 것에 적용될 함수들이 많이 있다면 리더 모나드로 그 미래 결과를 추출하는 것처럼 할 수 있으며 `>>=` 구현이 모두 잘 작동하도록 처리합니다.

## 세련된 상태 있는 계산 {#state}

![don't jest with texas](assets/images/for-a-few-monads-more/texas.png){.left width=244 height=230}

하스켈은 순수 언어이므로 프로그램은 전역 상태나 변수를 변경할 수 없고 계산한 결과만 반환하는 함수들로 이루어집니다.
이 제약은 사실 프로그램을 추론하기 더 쉽게 합니다. 어느 시점에 모든 변수의 값이 무엇인지 걱정하지 않아도 되기 때문입니다.
그러나 어떤 문제는 시간이 지나며 변하는 상태에 의존한다는 점에서 본질적으로 상태를 가집니다.
그런 문제는 하스켈에 문제가 되지 않지만 때로는 모델링하기 조금 번거롭습니다.
그래서 하스켈에는 모든 것을 깔끔하고 순수하게 유지하면서 상태 있는 문제를 아주 쉽게 처리할 수 있게 해 주는 상태(State) 모나드라는 것이 있습니다.

[When we were dealing with random numbers](input-and-output.html#randomness)(난수를 다룰 때) 난수 생성기를 매개변수로 받아 난수와 새로운 난수 생성기를 반환하는 함수들을 다루었습니다.
여러 난수를 생성하려면 이전 함수가 결과와 함께 반환한 난수 생성기를 항상 사용해야 했습니다.
`StdGen`을 받아 그 생성기를 바탕으로 동전을 세 번 던지는 함수를 만들 때 다음처럼 해야 했습니다.

```{.haskell:hs}
threeCoins :: StdGen -> (Bool, Bool, Bool)
threeCoins gen =
    let (firstCoin, newGen) = random gen
        (secondCoin, newGen') = random newGen
        (thirdCoin, newGen'') = random newGen'
    in  (firstCoin, secondCoin, thirdCoin)
```

생성기 `gen`을 받으면 `random gen`이 새 생성기와 함께 `Bool` 값을 반환했습니다.
두 번째 동전을 던지기 위해 새 생성기를 사용했고 그다음도 같은 식이었습니다.
대부분 다른 언어에서는 난수와 함께 새 생성기를 반환할 필요가 없습니다.
기존 것을 변경하기만 하면 됩니다!
그러나 하스켈은 순수하므로 그렇게 할 수 없습니다. 따라서 어떤 상태를 받아 결과와 새 상태를 만들고 그 새 상태로 새 결과들을 생성해야 했습니다.

이런 방식으로 상태 있는 계산을 수동 처리하지 않으려면 하스켈의 순수성을 포기해야 한다고 생각할 수도 있습니다.
그럴 필요는 없습니다. 상태 모나드라는 특수한 작은 모나드가 있어 하스켈 프로그래밍을 멋지게 하는 순수성을 전혀 포기하지 않고 모든 상태 관련 작업을 대신 처리해 주기 때문입니다.

그러면 상태 있는 계산이라는 개념을 더 잘 이해하기 위해 타입을 부여해 봅시다.
상태 있는 계산은 어떤 상태를 받아 새 상태와 함께 값을 반환하는 함수라고 하겠습니다.
그 함수는 다음 타입을 가질 것입니다.

```{.haskell:hs}
s -> (a,s)
```

`s`는 상태의 타입이며 `a`는 상태 있는 계산의 결과입니다.

::: {.hintbox}
대부분 다른 언어의 할당은 상태 있는 계산으로 생각할 수 있습니다.
예를 들어 명령형 언어에서 `x = 5`를 하면 보통 값 `5`를 변수 `x`에 할당하며 표현식으로서도 값 `5`를 가집니다.
이것을 함수형 관점에서 보면 상태(이전에 할당된 모든 변수)를 받아 결과(이 경우 `5`)와 새로운 상태(이전의 모든 변수 매핑에 새로 할당된 변수를 추가한 것)를 반환하는 함수라고 볼 수 있습니다.
:::

상태를 받아 결과와 새 상태를 반환하는 함수인 이 상태 있는 계산도 문맥 있는 값으로 생각할 수 있습니다.
실제 값은 결과이며 문맥은 실제로 그 결과를 얻으려면 초기 상태를 제공해야 하고 결과를 얻는 것 외에 새 상태도 얻는다는 것입니다.

### 스택과 돌 

스택 조작을 모델링하고 싶다고 합시다.
물건들이 하나씩 위에 쌓인 스택이 있고 그 스택 위에 물건을 넣거나 스택 위에서 물건을 꺼낼 수 있습니다.
스택 위에 항목을 놓을 때는 스택에 푸시(push)한다고 하고 스택의 맨 위에서 꺼낼 때는 팝(pop)한다고 합니다.
스택 맨 아래에 있는 것을 원한다면 위에 있는 것을 모두 팝해야 합니다.

리스트를 사용해 스택을 표현하며 리스트의 머리가 스택 맨 위가 될 것입니다.
작업에 도움을 줄 함수 두 개 `pop`과 `push`를 만듭니다.
`pop`은 스택을 받아 항목 하나를 팝하고 결과로 그 항목과 그 항목이 없는 새 스택을 반환합니다.
`push`는 항목과 스택을 받은 다음 항목을 스택에 푸시합니다.
결과로 `()`을 새 스택과 함께 반환할 것입니다.
다음과 같습니다.

```{.haskell:hs}
type Stack = [Int]

pop :: Stack -> (Int,Stack)
pop (x:xs) = (x,xs)

push :: Int -> Stack -> ((),Stack)
push a xs = ((),a:xs)
```

스택에 항목을 푸시하는 데 중요한 결과값은 없고 주된 일은 스택을 바꾸는 것이므로 푸시의 결과로 `()`을 사용했습니다.
`push`의 첫 매개변수만 적용하면 상태 있는 계산을 얻는 점에 주목하세요.
`pop`은 타입 때문에 이미 상태 있는 계산입니다.

이 함수들로 스택을 시뮬레이션하는 작은 코드를 작성합시다.
스택을 받아 재미 삼아 `3`을 푸시한 다음 항목 두 개를 팝할 것입니다.
다음과 같습니다.

```{.haskell:hs}
stackManip :: Stack -> (Int, Stack)
stackManip stack = let
    ((),newStack1) = push 3 stack
    (a ,newStack2) = pop newStack1
    in pop newStack2
```

`stack`을 받아 `push 3 stack`을 수행하면 튜플이 나옵니다.
튜플의 첫 부분은 `()`이고 두 번째는 새 스택이며 `newStack1`라고 부릅니다.
그런 다음 `newStack1`에서 숫자를 팝하여 숫자 `a`(푸시했던 `3`)와 `newStack2`라고 부르는 새 스택을 얻습니다.
그다음 `newStack2`에서 숫자를 팝하여 `b`인 숫자와 `newStack3`을 얻습니다.
그 숫자와 스택의 튜플을 반환합니다.
실행해 봅시다.

```{.haskell:hs}
ghci> stackManip [5,8,2,1]
(5,[8,2,1])
```

좋습니다. 결과는 `5`이고 새 스택은 `[8,2,1]`입니다.
`stackManip` 자체도 상태 있는 계산임에 주목하세요.
여러 상태 있는 계산을 받아 하나로 연결했습니다.
음, 익숙하군요.

위의 `stackManip` 코드는 약간 번거롭습니다. 각 상태 있는 계산에 상태를 수동으로 주고 저장한 뒤 다음 것에 다시 주기 때문입니다.
각 함수에 스택을 수동으로 주는 대신 다음과 같은 것을 쓸 수 있다면 더 멋지지 않을까요?

```{.haskell:hs}
stackManip = do
    push 3
    a <- pop
    pop
```

상태 모나드를 사용하면 정확히 이것을 할 수 있습니다.
이런 상태 있는 계산들을 받아 상태를 수동 관리하지 않고 사용할 수 있게 됩니다.

### State 모나드 

`Control.Monad.State` 모듈은 상태 있는 계산을 감싸는 `newtype`를 제공합니다.
정의는 다음과 같습니다.

```{.haskell:hs}
newtype State s a = State { runState :: s -> (a,s) }
```

`State s a`는 `s` 타입 상태를 조작하고 `a` 타입 결과를 가지는 상태 있는 계산입니다.

상태 있는 계산이 무엇이며 문맥 있는 값으로도 생각할 수 있음을 보았으니 `Monad` 인스턴스를 확인해 봅시다.

```{.haskell:hs}
instance Monad (State s) where
    return x = State $ \s -> (x,s)
    (State h) >>= f = State $ \s -> let (a, newState) = h s
                                        (State g) = f a
                                    in  g newState
```

먼저 `return`을 살펴봅시다.
`return`의 목표는 값을 받아 언제나 그 값을 결과로 갖는 상태 있는 계산을 만드는 것입니다.
그래서 그냥 람다 `\s -> (x,s)`를 만듭니다.
항상 `x`를 상태 있는 계산의 결과로 제시하고 상태는 변경하지 않습니다. `return`은 값을 최소 문맥에 넣어야 하기 때문입니다.
따라서 `return`은 특정 값을 결과로 제시하고 상태는 변경하지 않는 상태 있는 계산을 만듭니다.

![im a cop](assets/images/for-a-few-monads-more/badge.png){.right width=182 height=160}

`>>=`는 어떨까요?
`>>=`로 상태 있는 계산을 함수에 전달한 결과는 상태 있는 계산이어야 합니다. 그렇죠?
따라서 `State` `newtype` 래퍼로 시작한 뒤 람다를 입력합니다.
이 람다가 우리의 새 상태 있는 계산입니다.
그 내부에서 무슨 일이 일어날까요?
어떻게든 첫 상태 있는 계산에서 결과값을 추출해야 합니다.
지금 상태 있는 계산 안에 있으므로 상태 있는 계산 `h`에 현재 상태 `s`를 주면 결과와 새 상태의 쌍 `(a, newState)`이 나옵니다.
지금까지 `>>=`를 구현할 때마다 모나드 값에서 결과를 추출한 후에는 함수 `f`를 적용해 새 모나드 값을 얻었습니다.
`Writer`의 경우 그렇게 새 모나드 값을 얻은 뒤 기존 모노이드 값과 새 것을 `<>`하여 문맥이 처리되도록 해야 했습니다.
여기서는 `f a`를 수행하여 새 상태 있는 계산 `g`을 얻습니다.
이제 새 상태 있는 계산과 새 상태(`newState`라는 이름)가 있으므로 그냥 그 상태 있는 계산 `g`를 `newState`에 적용합니다.
결과는 최종 결과와 최종 상태의 튜플입니다!

따라서 `>>=`를 사용해 두 상태 있는 계산을 연결하는데, 두 번째 것은 앞의 결과를 받는 함수 안에 숨겨져 있습니다.
`pop`과 `push`는 이미 상태 있는 계산이므로 `State` 래퍼로 감싸기는 쉽습니다.
보세요.

```{.haskell:hs}
import Control.Monad.State

pop :: State Stack Int
pop = State $ \(x:xs) -> (x,xs)

push :: Int -> State Stack ()
push a = State $ \xs -> ((),a:xs)
```

`pop`은 이미 상태 있는 계산이고 `push`는 `Int`를 받아 상태 있는 계산을 반환합니다.
이제 스택에 `3`을 푸시하고 숫자 두 개를 팝했던 이전 예를 다음처럼 다시 쓸 수 있습니다.

```{.haskell:hs}
import Control.Monad.State

stackManip :: State Stack Int
stackManip = do
    push 3
    a <- pop
    pop
```

푸시 한 번과 팝 두 번을 하나의 상태 있는 계산으로 연결한 것을 보세요.
`newtype` 래퍼에서 풀어내면 초기 상태를 제공할 수 있는 함수를 얻습니다.

```{.haskell:hs}
ghci> runState stackManip [5,8,2,1]
(5,[8,2,1])
```

`a`를 전혀 사용하지 않았으므로 첫 `pop`을 `a`에 바인딩할 필요는 없었습니다.
따라서 다음처럼 쓸 수도 있었습니다.

```{.haskell:hs}
stackManip :: State Stack Int
stackManip = do
    push 3
    pop
    pop
```

꽤 멋집니다.
하지만 다음처럼 하고 싶다면요? 스택에서 숫자 하나를 팝한 뒤 그 숫자가 `5`라면 다시 스택에 넣고 멈추지만 `5`가 아니라면 `3`과 `8`을 다시 푸시합니다.
코드는 다음과 같습니다.

```{.haskell:hs}
stackStuff :: State Stack ()
stackStuff = do
    a <- pop
    if a == 5
        then push 5
        else do
            push 3
            push 8
```

상당히 단순합니다.
초기 스택을 주고 실행해 봅시다.

```{.haskell:hs}
ghci> runState stackStuff [9,0,2,1,0]
((),[8,3,0,2,1,0])
```

`do` 표현식의 결과는 모나드 값이며 `State` 모나드에서는 단일 `do` 표현식 또한 상태 있는 함수임을 기억하세요.
`stackManip`과 `stackStuff`는 일반 상태 있는 계산이므로 연결하여 추가 상태 있는 계산을 생성할 수 있습니다.

```{.haskell:hs}
moreStack :: State Stack ()
moreStack = do
    a <- stackManip
    if a == 100
        then stackStuff
        else return ()
```

현재 스택에서 `stackManip`의 결과가 `100`이면 `stackStuff`를 실행하고 그렇지 않으면 아무것도 하지 않습니다.
`return ()`은 그냥 상태를 그대로 유지하고 아무것도 하지 않습니다.

`Control.Monad.State` 모듈은 `MonadState`라는 타입 클래스를 제공하며 여기에는 꽤 유용한 두 함수 `get`와 `put`이 있습니다.
`State`에 대해 `get` 함수는 다음과 같이 구현됩니다.

```{.haskell:hs}
get = State $ \s -> (s,s)
```

따라서 그냥 현재 상태를 받아 결과로 제시합니다.
`put` 함수는 어떤 상태를 받아 현재 상태를 그것으로 대체하는 상태 있는 함수를 만듭니다.

```{.haskell:hs}
put newState = State $ \s -> ((),newState)
```

따라서 이것들로 현재 스택이 무엇인지 보거나 완전히 다른 스택으로 대체할 수 있습니다.
다음처럼요.

```{.haskell:hs}
stackyStack :: State Stack ()
stackyStack = do
    stackNow <- get
    if stackNow == [1,2,3]
        then put [8,3,1]
        else put [9,2,1]
```

`>>=`가 `State` 값에만 동작한다면 타입이 무엇일지 살펴볼 가치가 있습니다.

```{.haskell:hs}
(>>=) :: State s a -> (a -> State s b) -> State s b
```

상태의 타입 `s`는 유지되지만 결과 타입은 `a`에서 `b`로 바뀔 수 있는 것을 보세요.
결과가 서로 다른 타입인 여러 상태 있는 계산을 연결할 수 있지만 상태의 타입은 같아야 한다는 뜻입니다.
왜 그럴까요?
예를 들어 `Maybe`에서 `>>=`의 타입은 다음과 같습니다.

```{.haskell:hs}
(>>=) :: Maybe a -> (a -> Maybe b) -> Maybe b
```

모나드 자체인 `Maybe`가 바뀌지 않는 것은 말이 됩니다.
서로 다른 두 모나드 사이에 `>>=`를 사용하는 것은 말이 되지 않을 것입니다.
상태 모나드에서는 모나드가 실제로 `State s`이므로 `s`가 달랐다면 두 다른 모나드 사이에 `>>=`를 사용하고 있는 셈입니다.

### 난수와 상태 모나드 

이번 절의 시작에서 난수 생성이 때때로 번거로울 수 있음을 보았습니다. 모든 난수 함수가 생성기를 받아 난수와 새 생성기를 반환하며 또 다른 난수를 생성하려면 기존 생성기 대신 새 생성기를 써야 하기 때문입니다.
상태 모나드는 이 일을 훨씬 쉽게 처리하게 합니다.

`System.Random`의 `random` 함수는 다음 타입을 가집니다.

```{.haskell:hs}
random :: (RandomGen g, Random a) => g -> (a, g)
```

즉 난수 생성기를 받아 새 생성기와 함께 난수를 생성합니다.
상태 있는 계산임을 알 수 있으므로 `State` `newtype` 생성자로 감싼 뒤 상태 전달을 대신 처리하도록 모나드 값으로 사용할 수 있습니다.

```{.haskell:hs}
import System.Random
import Control.Monad.State

randomSt :: (RandomGen g, Random a) => State g a
randomSt = State random
```

이제 동전을 세 번 던지고 싶다면(`True`는 뒷면, `False`는 앞면) 다음과 같이 하기만 하면 됩니다.

```{.haskell:hs}
import System.Random
import Control.Monad.State

threeCoins :: State StdGen (Bool,Bool,Bool)
threeCoins = do
    a <- randomSt
    b <- randomSt
    c <- randomSt
    return (a,b,c)
```

`threeCoins`는 이제 상태 있는 계산입니다. 초기 난수 생성기를 받아 첫 `randomSt`에 전달하면 숫자와 새 생성기가 나오고 그것이 다음 것으로 전달되는 식입니다.
`return (a,b,c)`으로 가장 최근의 생성기를 바꾸지 않고 `(a,b,c)`를 결과로 제시합니다.
시험해 봅시다.

```{.haskell:hs}
ghci> runState threeCoins (mkStdGen 33)
((True,False,True),680029187 2103410263)
```

좋습니다.
단계 사이에 어떤 상태를 유지해야 하는 이런 일을 수행하기가 훨씬 덜 번거로워졌습니다!

## 벽 위의 오류, 오류야 {#error}

`Maybe`가 값에 실패 가능성의 문맥을 추가하는 데 사용된다는 것을 이제 압니다.
값은 `Just something`이나 `Nothing`일 수 있습니다.
아무리 유용해도 `Nothing`이 있으면 어떤 종류의 실패가 발생했다는 것만 알고 어떤 실패였는지, 왜 실패했는지 알려 주는 정보를 더 넣을 수는 없습니다.

반면 `Either e a` 타입은 값에 실패 가능성의 문맥을 통합하면서 실패에 값을 붙일 수도 있게 하여 무엇이 잘못됐는지 설명하거나 실패에 관한 다른 유용한 정보를 제공할 수 있게 합니다.
`Either e a` 값은 정답과 성공을 뜻하는 `Right` 값이거나 실패를 뜻하는 `Left` 값일 수 있습니다.
예를 들어요.

```{.haskell:hs}
ghci> :t Right 4
Right 4 :: (Num t) => Either a t
ghci> :t Left "out of cheese error"
Left "out of cheese error" :: Either [Char] b
```

사실상 강화된 `Maybe`이므로 모나드라는 것은 말이 됩니다. 마찬가지로 실패 가능성의 문맥이 추가된 값으로 볼 수 있으며 이제는 오류가 있을 때도 값이 붙는다는 차이만 있습니다.

`Monad` 인스턴스는 `Maybe`의 인스턴스와 비슷합니다.

```{.haskell:hs}
instance Monad (Either e) where
    return x = Right x
    Right x >>= f = f x
    Left err >>= f = Left err
```

언제나처럼 `return`은 값을 받아 최소 기본 문맥에 넣습니다.
결과가 존재하는 성공한 계산을 나타내기 위해 `Right`를 사용하므로 값을 `Right` 생성자로 감쌉니다.
`Maybe`의 `return`와 아주 비슷합니다.

`>>=`는 가능한 두 경우인 `Left`와 `Right`를 검사합니다.
`Right`의 경우 그 내부의 값에 함수 `f`를 적용합니다. `Just`의 경우 함수가 내용에 그냥 적용되는 것과 비슷합니다.
오류의 경우 실패를 설명하는 내용물과 함께 `Left` 값이 유지됩니다.

`Maybe`와 달리 `do` 표기법에서의 패턴 매칭 실패는 `Left` 값이 아니라 런타임 예외를 발생시킨다는 점에 주의하세요.

어쨌든 사용 예를 몇 가지 보겠습니다.

```{.haskell:hs}
ghci> Left "boom" >>= \x -> return (x+1)
Left "boom"
ghci> Right 100 >>= \x -> Left "no way!"
Left "no way!"
```

`>>=`를 사용해 `Left` 값을 함수에 전달하면 함수는 무시되고 동일한 `Left` 값이 반환됩니다.
`Right` 값을 함수에 전달하면 함수가 내부의 것에 적용됩니다. 그러나 이 경우 어차피 그 함수가 `Left` 값을 생성했습니다!

이 모나드를 사용하는 것은 `Maybe`를 모나드로 쓰는 것과 매우 비슷합니다.
앞 장에서 `Maybe`의 모나드적 측면을 사용하여 줄타기하는 사람의 균형 장대에 새가 내려앉는 것을 시뮬레이션했습니다.
연습 삼아 줄타기하는 사람이 미끄러져 떨어질 때 장대 양쪽에 각각 새가 몇 마리 있었는지 기억하도록 `Either`로 다시 작성해 보세요.

## 유용한 모나드 함수 몇 가지 {#useful-monadic-functions}

이번 절에서는 모나드 값에 작용하거나 결과로 모나드 값을 반환하는(또는 둘 다인) 함수 몇 개를 탐구합니다.
이러한 함수들은 보통 모나드 함수라고 부릅니다.
일부는 완전히 새롭지만 일부는 `filter`와 `foldl`처럼 이미 알고 있는 함수들의 모나드 버전일 것입니다.
그것들이 무엇인지 봅시다!

### liftM과 친구들 

![im a cop too](assets/images/for-a-few-monads-more/wolf.png){.right width=394 height=222}

모나드 산 정상으로 가는 여정을 시작했을 때 먼저 매핑할 수 있는 것들을 위한 펑터를 살펴보았습니다.
그다음 애플리케이티브 펑터라는 개선된 펑터를 배웠습니다. 여러 애플리케이티브 값 사이에 일반 함수를 적용하고 일반 값을 받아 어떤 기본 문맥에 넣을 수 있게 해 주었습니다.
마지막으로 개선된 애플리케이티브 펑터로 모나드를 도입했습니다. 문맥 있는 이러한 값을 어떻게든 일반 함수에 전달할 수 있는 능력을 추가했습니다.

따라서 모든 모나드는 애플리케이티브 펑터이고 모든 애플리케이티브 펑터는 펑터입니다.
`Applicative` 타입 클래스에는 타입을 `Applicative`의 인스턴스로 만들기 전에 `Functor`의 인스턴스여야 한다는 클래스 제약이 있습니다.
마찬가지로 `Monad` 클래스는 `Applicative` 제약을 강제하여 모든 모나드 인스턴스가 확실히 애플리케이티브 펑터 인스턴스 위에 구성되도록 보장합니다.

그러나 모든 모나드가 펑터이기는 해도 `liftM` 함수 덕분에 `Functor` 인스턴스에 의존할 필요는 없습니다.
`liftM`은 함수와 모나드 값을 받아 모나드 값에 매핑합니다.
그러므로 거의 `fmap`와 같은 것입니다!
다음은 `liftM`의 타입입니다.

```{.haskell:hs}
liftM :: (Monad m) => (a -> b) -> m a -> m b
```

그리고 다음은 `fmap`의 타입입니다.

```{.haskell:hs}
fmap :: (Functor f) => (a -> b) -> f a -> f b
```

어떤 타입의 `Functor`와 `Monad` 인스턴스가 펑터 및 모나드 법칙을 준수한다면 둘은 같은 것입니다(지금까지 만난 모든 모나드가 둘 다 준수합니다).
이는 `pure`와 `return`가 같은 일을 하지만 하나는 `Applicative` 클래스 제약이 있고 다른 하나는 `Monad` 제약이 있는 것과 비슷합니다.
`liftM`을 시험해 봅시다.

```{.haskell:hs}
ghci> liftM (*3) (Just 8)
Just 24
ghci> fmap (*3) (Just 8)
Just 24
ghci> runWriter $ liftM not $ Writer (True, "chickpeas")
(False,"chickpeas")
ghci> runWriter $ fmap not $ Writer (True, "chickpeas")
(False,"chickpeas")
ghci> runState (liftM (+100) pop) [1,2,3,4]
(101,[2,3,4])
ghci> runState (fmap (+100) pop) [1,2,3,4]
(101,[2,3,4])
```

`fmap`가 `Maybe` 값에서 어떻게 작동하는지는 이미 꽤 잘 알고 있습니다.
`liftM`은 같은 일을 합니다.
`Writer` 값에서는 함수가 튜플의 첫 성분인 결과에 매핑됩니다.
상태 있는 계산에 `fmap`나 `liftM`을 수행하면 또 다른 상태 있는 계산이 되지만 그 최종 결과만 주어진 함수로 변경됩니다.
이 경우 실행 전에 `pop`에 `(+100)`을 매핑하지 않았다면 `(1,[2,3,4])`를 반환했을 것입니다.

`liftM`은 다음과 같이 구현됩니다.

```{.haskell:hs}
liftM :: (Monad m) => (a -> b) -> m a -> m b
liftM f m = m >>= (\x -> return (f x))
```

또는 `do` 표기법으로요.

```{.haskell:hs}
liftM :: (Monad m) => (a -> b) -> m a -> m b
liftM f m = do
    x <- m
    return (f x)
```

모나드 값 `m`을 함수에 전달하고 결과에 함수 `f`를 적용한 뒤 다시 기본 문맥에 넣습니다.
모나드 법칙 덕분에 문맥은 바뀌지 않고 모나드 값이 제시하는 결과만 바뀐다고 보장됩니다.
`liftM`은 `Functor` 타입 클래스를 전혀 참조하지 않고 구현됨을 알 수 있습니다.
이는 모나드가 제공하는 기능만 사용하여 `fmap`(또는 `liftM`, 원하는 대로 부르세요)를 구현할 수 있다는 뜻입니다.
이 때문에 모나드는 평범한 펑터보다 강력하다고 결론 내릴 수 있습니다.

`Applicative` 타입 클래스는 문맥 있는 값들 사이에 마치 일반 값인 것처럼 함수를 적용할 수 있게 해 줍니다.
다음처럼요.

```{.haskell:hs}
ghci> (+) <$> Just 3 <*> Just 5
Just 8
ghci> (+) <$> Just 3 <*> Nothing
Nothing
```

이 애플리케이티브 스타일을 사용하면 꽤 쉬워집니다.
`<$>`는 그냥 `fmap`이고 `<*>`는 아래 타입을 가진 `Applicative` 타입 클래스의 함수입니다.

```{.haskell:hs}
(<*>) :: (Applicative f) => f (a -> b) -> f a -> f b
```

따라서 `fmap`와 비슷하지만 함수 자체가 문맥 안에 있습니다.
어떻게든 문맥에서 추출해 `f a` 값에 매핑한 다음 문맥을 다시 조립해야 합니다.
하스켈에서는 모든 함수가 기본적으로 커링되므로 `<$>`와 `<*>`의 조합으로 여러 매개변수를 받는 함수를 애플리케이티브 값들 사이에 적용할 수 있습니다.

어쨌든 `fmap`처럼 `<*>` 또한 `Monad` 타입 클래스가 제공하는 것만으로 구현할 수 있음이 밝혀졌습니다.
`ap` 함수는 기본적으로 `<*>`인데 `Applicative` 대신 `Monad` 제약이 있을 뿐입니다.
정의는 다음과 같습니다.

```{.haskell:hs}
ap :: (Monad m) => m (a -> b) -> m a -> m b
ap mf m = do
    f <- mf
    x <- m
    return (f x)
```

`mf`는 함수가 결과인 모나드 값입니다.
값뿐 아니라 함수도 문맥 안에 있으므로 문맥에서 함수를 가져와 `f`라고 부르고 값을 가져와 `x`라고 부른 뒤 마지막으로 값에 함수를 적용하고 결과로 제시합니다.
간단한 시연입니다.

```{.haskell:hs}
ghci> Just (+3) <*> Just 4
Just 7
ghci> Just (+3) `ap` Just 4
Just 7
ghci> [(+1),(+2),(+3)] <*> [10,11]
[11,12,12,13,13,14]
ghci> [(+1),(+2),(+3)] `ap` [10,11]
[11,12,12,13,13,14]
```

이제 `Monad`의 함수를 사용해 `Applicative`의 함수를 구현할 수 있으므로 모나드가 애플리케이티브보다 강력하기도 하다는 것을 알 수 있습니다.
사실 어떤 타입이 모나드임을 알아내면 많은 경우 먼저 `Monad` 인스턴스를 작성한 다음 `pure`가 `return`이고 `<*>`가 `ap`이라고 말해 `Applicative` 인스턴스를 만듭니다.
마찬가지로 어떤 것에 `Monad` 인스턴스가 이미 있다면 `fmap`가 `liftM`라고 해서 `Functor` 인스턴스를 부여할 수 있습니다.

`liftA2` 함수는 두 애플리케이티브 값 사이에 함수를 적용하기 위한 편의 함수입니다.
간단히 다음과 같이 정의됩니다.

```{.haskell:hs}
liftA2 :: (Applicative f) => (a -> b -> c) -> f a -> f b -> f c
liftA2 f x y = f <$> x <*> y
```

`liftM2` 함수는 같은 일을 하지만 `Monad` 제약이 있을 뿐입니다.
`liftM3`, `liftM4`, `liftM5`도 존재합니다.

모나드가 애플리케이티브와 펑터보다 강력함과 모든 모나드가 펑터와 애플리케이티브 펑터임에도 반드시 `Functor` 및 `Applicative` 인스턴스가 따로 구현되어 있는 것은 아님을 보았고, 그래서 펑터와 애플리케이티브 펑터가 사용하는 함수의 모나드 버전을 살펴보았습니다.

### join 함수 

생각해 볼 만한 것이 있습니다. 한 모나드 값의 결과가 다른 모나드 값이라면 즉 모나드 값 하나가 다른 것 안에 중첩되어 있다면 단일 일반 모나드 값으로 평탄화할 수 있을까요?
예를 들어 `Just (Just 9)`이 있을 때 `Just 9`로 만들 수 있을까요?
모든 중첩된 모나드 값은 평탄화할 수 있고 이것은 실제로 모나드 고유의 성질임이 밝혀졌습니다.
이를 위해 `join` 함수가 있습니다.
타입은 다음과 같습니다.

```{.haskell:hs}
join :: (Monad m) => m (m a) -> m a
```

모나드 값 안의 모나드 값을 받아 그냥 모나드 값을 주므로 일종의 평탄화입니다.
`Maybe` 값들에서의 모습입니다.

```{.haskell:hs}
ghci> join (Just (Just 9))
Just 9
ghci> join (Just Nothing)
Nothing
ghci> join Nothing
Nothing
```

첫 줄에는 성공한 계산의 결과로 성공한 계산이 있으므로 둘 다 하나의 큰 성공한 계산으로 합쳐집니다.
두 번째 줄에는 `Just` 값의 결과로 `Nothing`이 있습니다.
이전에 `Maybe` 값을 다루며 여러 개를 하나로 결합할 때는 `<*>`든 `>>=`든 결과가 `Just` 값이 되려면 모두 `Just` 값이어야 했습니다.
중간에 실패가 있으면 결과가 실패였고 여기서도 같은 일이 일어납니다.
세 번째 줄에서는 처음부터 실패인 것을 평탄화하려 하므로 결과 또한 실패입니다.

리스트를 평탄화하는 것은 아주 직관적입니다.

```{.haskell:hs}
ghci> join [[1,2,3],[4,5,6]]
[1,2,3,4,5,6]
```

보시다시피 리스트에서 `join`은 그냥 `concat`입니다.
결과 자체가 `Writer` 값인 `Writer` 값을 평탄화하려면 모노이드 값들을 `<>`해야 합니다.

```{.haskell:hs}
ghci> runWriter $ join (Writer (Writer (1,"aaa"),"bbb"))
(1,"bbbaaa")
```

바깥 모노이드 값 `"bbb"`가 먼저 오고 거기에 `"aaa"`가 붙습니다.
직관적으로 말하면 `Writer` 값의 결과가 무엇인지 조사할 때 먼저 그 모노이드 값을 로그에 기록해야 하고 그 뒤에야 내부에 무엇이 있는지 확인할 수 있습니다.

`Either` 값을 평탄화하는 것은 `Maybe` 값을 평탄화하는 것과 매우 비슷합니다.

```{.haskell:hs}
ghci> join (Right (Right 9)) :: Either String Int
Right 9
ghci> join (Right (Left "error")) :: Either String Int
Left "error"
ghci> join (Left "error") :: Either String Int
Left "error"
```

결과가 상태 있는 계산인 상태 있는 계산에 `join`을 적용하면 먼저 바깥 상태 있는 계산을 실행하고 뒤이어 결과로 나온 것을 실행하는 상태 있는 계산이 결과입니다.
보세요.

```{.haskell:hs}
ghci> runState (join (State $ \s -> (push 10,1:2:s))) [0,0,0]
((),[10,1,2,0,0,0])
```

여기서 람다는 상태를 받아 `2`와 `1`을 스택에 넣고 `push 10`을 결과로 제시합니다.
따라서 이 전체를 `join`으로 평탄화한 다음 실행하면 먼저 `2`와 `1`을 스택에 넣고 나서 `push 10`이 수행되어 `10`을 맨 위에 푸시합니다.

`join`의 구현은 다음과 같습니다.

```{.haskell:hs}
join :: (Monad m) => m (m a) -> m a
join mm = do
    m <- mm
    m
```

`mm`의 결과는 모나드 값이므로 그 결과를 얻은 뒤 모나드 값이기 때문에 그냥 그 자체로 한 줄에 둡니다.
여기서 요령은 `m <- mm`를 수행할 때 우리가 속한 모나드의 문맥이 처리된다는 것입니다.
예를 들어 `Maybe` 값에서는 바깥과 안쪽 값 모두 `Just` 값일 경우에만 `Just` 값이 결과인 이유입니다.
`mm` 값을 미리 `Just (Just 8)`로 설정했다면 다음과 같은 모습입니다.

```{.haskell:hs}
joinedMaybes :: Maybe Int
joinedMaybes = do
    m <- Just (Just 8)
    m
```

![im a cop too as well also](assets/images/for-a-few-monads-more/tipi.png){.right width=253 height=379}

아마 `join`에 관해 가장 흥미로운 점은 모든 모나드에 대해 `>>=`로 모나드 값을 함수에 전달하는 것이 그 값에 함수를 매핑한 뒤 `join`으로 결과인 중첩 모나드 값을 평탄화하는 것과 같다는 것입니다!
다시 말해 `m >>= f`는 항상 `join (fmap f m)`와 같습니다!
생각해 보면 말이 됩니다.
`>>=`에서는 항상 모나드 값을 일반 값을 받아 모나드 값을 반환하는 함수에 어떻게 전달할지 생각합니다.
그 함수를 모나드 값에 그냥 매핑하면 모나드 값 안에 모나드 값이 있습니다.
예를 들어 `Just 9`과 함수 `\x -> Just (x+1)`이 있다고 합시다.
이 함수를 `Just 9`에 매핑하면 `Just (Just 10)`이 남습니다.

`m >>= f`가 항상 `join (fmap f m)`와 같다는 사실은 어떤 타입에 대해 직접 `Monad` 인스턴스를 만들 때 매우 유용합니다. `>>=`를 어떻게 구현할지 알아내는 것보다 중첩된 모나드 값을 어떻게 평탄화할지 알아내는 것이 흔히 더 쉽기 때문입니다.

### filterM 

`filter` 함수는 사실상 하스켈 프로그래밍의 빵입니다(`map`는 버터입니다).
술어와 필터링할 리스트를 받은 뒤 술어를 만족하는 원소만 남아 있는 새 리스트를 반환합니다.
타입은 다음과 같습니다.

```{.haskell:hs}
filter :: (a -> Bool) -> [a] -> [a]
```

술어는 리스트 원소를 받아 `Bool` 값을 반환합니다.
그렇다면 반환하는 `Bool` 값이 실제로 모나드 값이라면 어떨까요?
와!
즉 문맥을 가지고 온다면요?
작동할 수 있을까요?
예를 들어 술어가 생성하는 모든 `True`나 `False` 값에 `["Accepted the number 5"]`나 `["3 is too small"]` 같은 수반되는 모노이드 값도 있다면 어떨까요?
작동할 것 같군요.
그 경우 결과 리스트도 그 과정에서 생성된 모든 로그 값의 로그를 함께 갖기를 기대할 것입니다.
따라서 술어가 반환하는 `Bool`이 문맥을 갖는다면 최종 리스트에도 문맥이 붙기를 기대합니다. 그렇지 않으면 각각의 `Bool`이 가지고 온 문맥을 잃을 테니까요.

`Control.Monad`의 `filterM` 함수가 우리가 원하는 바로 그 일을 합니다!
타입은 다음과 같습니다.

```{.haskell:hs}
filterM :: (Monad m) => (a -> m Bool) -> [a] -> m [a]
```

술어는 결과가 `Bool`인 모나드 값을 반환하지만 모나드 값이기 때문에 문맥은 실패 가능성부터 비결정성 그 이상까지 무엇이든 될 수 있습니다!
최종 결과에 문맥이 반영됨을 보장하기 위해 결과도 모나드 값입니다.

리스트를 받아 4보다 작은 값만 남겨 봅시다.
시작할 때는 그냥 일반 `filter` 함수를 사용합니다.

```{.haskell:hs}
ghci> filter (\x -> x < 4) [9,1,5,2,10,3]
[1,2,3]
```

아주 쉽습니다.
이제 `True`나 `False` 결과를 제시하는 것 외에도 무엇을 했는지 로그를 제공하는 술어를 만듭시다.
물론 이를 위해 `Writer` 모나드를 사용합니다.

```{.haskell:hs}
keepSmall :: Int -> Writer [String] Bool
keepSmall x
    | x < 4 = do
        tell ["Keeping " ++ show x]
        return True
    | otherwise = do
        tell [show x ++ " is too large, throwing it away"]
        return False
```

그냥 `Bool`을 반환하는 대신 이 함수는 `Writer [String] Bool`을 반환합니다.
모나드 술어입니다.
멋지게 들리지 않나요?
숫자가 `4`보다 작으면 그것을 유지한다고 보고한 뒤 `return True`를 합니다.

이제 리스트와 함께 `filterM`에 전달합시다.
술어가 `Writer` 값을 반환하므로 결과 리스트 역시 `Writer` 값일 것입니다.

```{.haskell:hs}
ghci> fst $ runWriter $ filterM keepSmall [9,1,5,2,10,3]
[1,2,3]
```

결과 `Writer` 값의 결과를 조사하면 모든 것이 올바르다는 것을 알 수 있습니다.
이제 로그를 출력해 무엇을 얻었는지 봅시다.

```{.haskell:hs}
ghci> mapM_ putStrLn $ snd $ runWriter $ filterM keepSmall [9,1,5,2,10,3]
9 is too large, throwing it away
Keeping 1
5 is too large, throwing it away
Keeping 2
10 is too large, throwing it away
Keeping 3
```

훌륭합니다.
따라서 단지 `filterM`에 모나드 술어를 제공하기만 해서 사용한 모나드 문맥을 활용하며 리스트를 필터링할 수 있었습니다.

아주 멋진 하스켈 기법은 `filterM`으로 리스트의 멱집합을 얻는 것입니다(지금은 리스트를 집합이라고 생각합시다).
어떤 집합의 멱집합은 그 집합의 모든 부분집합을 모은 집합입니다.
따라서 `[1,2,3]` 같은 집합이 있다면 멱집합은 다음 집합들을 포함할 것입니다.

```{.haskell:hs}
[1,2,3]
[1,2]
[1,3]
[1]
[2,3]
[2]
[3]
[]
```

다시 말해 멱집합을 얻는 것은 집합에서 원소를 유지하거나 버리는 모든 조합을 얻는 것과 같습니다.
`[2,3]`은 원래 집합에서 숫자 `1`만 제외한 것과 같습니다.

어떤 리스트의 멱집합을 반환하는 함수를 만들기 위해 비결정성에 의존할 것입니다.
리스트 `[1,2,3]`을 받아 첫 원소인 `1`을 살펴보고 스스로 질문합니다. 유지할까요, 버릴까요?
사실 둘 다 하고 싶습니다.
따라서 리스트를 필터링하며 리스트의 모든 원소를 비결정적으로 유지하고 버리기도 하는 술어를 사용할 것입니다.
우리 `powerset` 함수입니다.

```{.haskell:hs}
powerset :: [a] -> [[a]]
powerset xs = filterM (\x -> [True, False]) xs
```

잠깐, 이게 전부라고요?
네.
원소가 무엇이든 무관하게 모든 원소를 버리거나 유지하는 것을 선택합니다.
비결정적 술어가 있으므로 결과 리스트 또한 비결정적 값이며 따라서 리스트들의 리스트입니다.
시험해 봅시다.

```{.haskell:hs}
ghci> powerset [1,2,3]
[[1,2,3],[1,2],[1,3],[1],[2,3],[2],[3],[]]
```

이해하려면 조금 생각해야 하지만 리스트를 무엇이 될지 몰라 한꺼번에 모든 것이 되기로 결정하는 비결정적 값으로 본다면 조금 더 쉽습니다.

### foldM 

`foldl`의 모나드 버전은 `foldM`입니다.
[folds section](../higher-order-functions.html#folds)(폴드 절)에서 배운 폴드를 기억한다면 `foldl`이 이항 함수, 초기 누산기, 폴드할 리스트를 받아 이항 함수로 왼쪽부터 단일 값으로 폴드함을 알 것입니다.
`foldM`도 같은 일을 하지만 모나드 값을 생성하는 이항 함수를 받아 그것으로 리스트를 폴드합니다.
놀랄 일도 아니지만 결과값도 모나드 값입니다.
`foldl`의 타입은 다음과 같습니다.

```{.haskell:hs}
foldl :: (a -> b -> a) -> a -> [b] -> a
```

반면 `foldM`은 다음 타입을 갖습니다.

```{.haskell:hs}
foldM :: (Monad m) => (a -> b -> m a) -> a -> [b] -> m a
```

이항 함수가 반환하는 값은 모나드 값이며 따라서 전체 폴드의 결과도 모나드 값입니다.
폴드로 숫자 리스트의 합을 구합시다.

```{.haskell:hs}
ghci> foldl (\acc x -> acc + x) 0 [2,8,3,1]
14
```

시작 누산기는 `0`이고 `2`가 누산기에 더해져 값이 `2`인 새 누산기를 얻습니다.
`8`이 이 누산기에 더해져 누산기 `10`이 되는 식이며 끝에 도달하면 최종 누산기가 결과입니다.

이제 숫자 리스트의 합을 구하되 리스트의 숫자 중 하나라도 `9`보다 크면 전체가 실패한다는 조건을 추가하고 싶다면요?
현재 숫자가 `9`보다 큰지 검사하고 그렇다면 실패하며 아니라면 즐겁게 계속 진행하는 이항 함수를 사용하는 것이 말이 될 것입니다.
실패 가능성이 추가되었으므로 이항 함수가 일반 누산기 대신 `Maybe` 누산기를 반환하게 합시다.
이항 함수입니다.

```{.haskell:hs}
binSmalls :: Int -> Int -> Maybe Int
binSmalls acc x
    | x > 9     = Nothing
    | otherwise = Just (acc + x)
```

이항 함수가 이제 모나드 함수이므로 일반 `foldl`과 사용할 수 없고 `foldM`을 사용해야 합니다.
다음과 같습니다.

```{.haskell:hs}
ghci> foldM binSmalls 0 [2,8,3,1]
Just 14
ghci> foldM binSmalls 0 [2,11,3,1]
Nothing
```

훌륭합니다!
리스트에서 한 숫자가 `9`보다 컸으므로 전체가 `Nothing`이라는 결과가 되었습니다.
`Writer` 값을 반환하는 이항 함수로 폴드하는 것도 멋집니다. 폴드가 진행되며 원하는 것을 무엇이든 기록할 수 있기 때문입니다.

### 안전한 RPN 계산기 만들기 

![i've found yellow!](assets/images/for-a-few-monads-more/miner.png){.left width=280 height=396}

[implementing an RPN calculator](http://learnyouahaskell.com/reverse-polish-notation-calculator)(RPN 계산기 구현) 문제를 해결할 때 입력이 말이 되는 한 잘 동작한다는 사실을 언급했습니다.
하지만 뭔가 잘못되면 전체 프로그램이 중단되었습니다.
이제 기존 코드를 받아 모나드적으로 만드는 방법을 알았으니 RPN 계산기에 `Maybe` 모나드를 활용하여 오류 처리를 추가합시다.

RPN 계산기는 `"1 3 + 2 *"` 같은 문자열을 받아 단어로 나누어 `["1","3","+","2","*"]` 같은 것을 얻은 뒤 빈 스택으로 시작해 이항 폴딩 함수로 리스트를 폴드하도록 구현했습니다. 숫자를 스택에 추가하거나 스택 위의 숫자들을 조작해 더하고 나누는 등의 작업을 했습니다.

다음은 함수의 주 본문입니다.

```{.haskell:hs}
import Data.List

solveRPN :: String -> Double
solveRPN = head . foldl foldingFunction [] . words
```

표현식을 문자열 리스트로 바꾸고 폴딩 함수로 폴드한 후 스택에 항목 하나만 남으면 그 항목을 답으로 반환했습니다.
다음은 폴딩 함수입니다.

```{.haskell:hs}
foldingFunction :: [Double] -> String -> [Double]
foldingFunction (x:y:ys) "*" = (x * y):ys
foldingFunction (x:y:ys) "+" = (x + y):ys
foldingFunction (x:y:ys) "-" = (y - x):ys
foldingFunction xs numberString = read numberString:xs
```

폴드의 누산기는 스택이었고 이것을 `Double` 값의 리스트로 표현했습니다.
폴딩 함수가 RPN 표현식을 훑으며 현재 항목이 연산자라면 스택 위에서 두 항목을 꺼내 그 사이에 연산자를 적용한 뒤 결과를 스택에 다시 넣었습니다.
현재 항목이 숫자를 나타내는 문자열이라면 그 문자열을 실제 숫자로 변환하고 기존 것과 같지만 맨 위에 숫자를 푸시한 새 스택을 반환했습니다.

먼저 폴딩 함수가 오류를 부드럽게 처리할 수 있도록 만듭시다.
타입은 현재의 것에서 다음으로 바뀔 것입니다.

```{.haskell:hs}
foldingFunction :: [Double] -> String -> Maybe [Double]
```

따라서 `Just`로 새 스택을 반환하거나 `Nothing`으로 실패합니다.

`reads` 함수는 `read`와 비슷하지만 읽기에 성공했을 때 원소 하나인 리스트를 반환합니다.
무언가를 읽지 못하면 빈 리스트를 반환합니다.
읽은 값을 반환하는 것 외에도 소비하지 않은 문자열 부분을 반환합니다.
작동하려면 항상 입력 전체를 소비해야 한다고 정하고 편의를 위해 `readMaybe` 함수로 만들겠습니다.
다음과 같습니다.

```{.haskell:hs}
readMaybe :: (Read a) => String -> Maybe a
readMaybe st = case reads st of [(x,"")] -> Just x
                                _ -> Nothing
```

시험해 봅시다.

```{.haskell:hs}
ghci> readMaybe "1" :: Maybe Int
Just 1
ghci> readMaybe "GO TO HELL" :: Maybe Int
Nothing
```

좋습니다. 작동하는 것 같습니다.
그러면 폴딩 함수를 실패할 수 있는 모나드 함수로 만듭시다.

```{.haskell:hs}
foldingFunction :: [Double] -> String -> Maybe [Double]
foldingFunction (x:y:ys) "*" = return ((x * y):ys)
foldingFunction (x:y:ys) "+" = return ((x + y):ys)
foldingFunction (x:y:ys) "-" = return ((y - x):ys)
foldingFunction xs numberString = liftM (:xs) (readMaybe numberString)
```

처음 세 경우는 이전과 같지만 새 스택이 `Just`로 감싸집니다(여기서는 `return`을 사용했지만 `Just`라고 써도 됩니다).
마지막 경우에는 `readMaybe numberString`를 수행한 뒤 `(:xs)`를 매핑합니다.
따라서 스택 `xs`가 `[1.0,2.0]`이고 `readMaybe numberString`의 결과가 `Just 3.0`라면 결과는 `Just [3.0,1.0,2.0]`입니다.
`readMaybe numberString`의 결과가 `Nothing`이면 결과는 `Nothing`입니다.
폴딩 함수 자체를 시험해 봅시다.

```{.haskell:hs}
ghci> foldingFunction [3,2] "*"
Just [6.0]
ghci> foldingFunction [3,2] "-"
Just [-1.0]
ghci> foldingFunction [] "*"
Nothing
ghci> foldingFunction [] "1"
Just [1.0]
ghci> foldingFunction [] "1 wawawawa"
Nothing
```

작동하는 것 같습니다!
이제 새롭게 개선된 `solveRPN`를 만들 차례입니다.
신사 숙녀 여러분, 여기에 있습니다!

```{.haskell:hs}
import Data.List

solveRPN :: String -> Maybe Double
solveRPN st = do
    [result] <- foldM foldingFunction [] (words st)
    return result
```

전처럼 문자열을 받아 단어 리스트로 만듭니다.
그런 다음 빈 스택으로 시작해 폴드하되 일반 `foldl` 대신 `foldM`을 수행합니다.
`foldM`의 결과는 리스트(최종 스택)를 담은 `Maybe` 값이어야 하고 그 리스트에는 값이 하나뿐이어야 합니다.
`do` 표현식으로 그 값을 얻어 `result`라고 부릅니다.
`foldM`이 `Nothing`을 반환하는 경우 전체는 `Nothing`이 될 것입니다. `Maybe`의 동작 방식이 그렇기 때문입니다.
또한 `do` 표현식에서 패턴 매칭한다는 점에 주목하세요. 리스트에 값이 둘 이상 있거나 아예 없다면 패턴 매칭에 실패해 `Nothing`이 생성됩니다.
마지막 줄에서는 `return result`를 수행해 RPN 계산의 결과를 최종 `Maybe` 값의 결과로 제시하기만 합니다.

시험해 봅시다.

```{.haskell:hs}
ghci> solveRPN "1 2 * 4 +"
Just 6.0
ghci> solveRPN "1 2 * 4 + 5 *"
Just 30.0
ghci> solveRPN "1 2 * 4"
Nothing
ghci> solveRPN "1 8 wharglbllargh"
Nothing
```

첫 번째 실패는 최종 스택이 원소 하나만 있는 리스트가 아니어서 `do` 표현식의 패턴 매칭이 실패하기 때문에 발생합니다.
두 번째 실패는 `readMaybe`가 `Nothing`을 반환해서 발생합니다.

### 모나드 함수 합성하기 

모나드 법칙을 배울 때 `<=<` 함수는 합성과 같지만 `a -> b` 같은 일반 함수 대신 `a -> m b` 같은 모나드 함수에 동작한다고 말했습니다.
예를 들어요.

```{.haskell:hs}
ghci> let f = (+1) . (*100)
ghci> f 4
401
ghci> let g = (\x -> return (x+1)) <=< (\x -> return (x*100))
ghci> Just 4 >>= g
Just 401
```

이 예에서는 먼저 일반 함수 두 개를 합성하고 결과 함수를 `4`에 적용한 뒤 모나드 함수 두 개를 합성하고 `>>=`로 `Just 4`를 결과 함수에 전달했습니다.

리스트에 많은 함수가 있다면 `id`를 초기 누산기로, `.` 함수를 이항 함수로 사용하여 모든 함수를 하나의 큰 함수로 합성할 수 있습니다.
다음은 예입니다.

```{.haskell:hs}
ghci> let f = foldr (.) id [(+1),(*100),(+1)]
ghci> f 1
201
```

함수 `f`는 숫자를 받아 `1`을 더하고 결과를 `100`으로 곱한 다음 거기에 `1`을 더합니다.
어쨌든 같은 방식으로 모나드 함수도 합성할 수 있습니다. 다만 일반 합성 대신 `<=<`를 쓰고 `id` 대신 `return`을 사용합니다.
`foldr` 대신 `foldM`을 쓰거나 할 필요는 없습니다. `<=<` 함수가 합성이 모나드 방식으로 이루어지도록 보장하기 때문입니다.

[previous chapter](a-fistful-of-monads.html#the-list-monad)(앞 장)에서 리스트 모나드를 알아갈 때 체스판에서 나이트가 한 위치에서 다른 위치로 정확히 세 번 이동해 갈 수 있는지 알아보는 데 사용했습니다.
체스판 위에서 나이트의 위치를 받고 다음에 할 수 있는 모든 이동을 반환하는 `moveKnight`라는 함수가 있었습니다.
그다음 세 번 이동한 뒤 있을 수 있는 모든 위치를 생성하기 위해 다음 함수를 만들었습니다.

```{.haskell:hs}
in3 start = return start >>= moveKnight >>= moveKnight >>= moveKnight
```

그리고 세 번 이동하여 `start`에서 `end`까지 갈 수 있는지 확인하기 위해 다음을 수행했습니다.

```{.haskell:hs}
canReachIn3 :: KnightPos -> KnightPos -> Bool
canReachIn3 start end = end `elem` in3 start
```

모나드 함수 합성을 이용하면 `in3` 같은 함수를 만들되 나이트가 세 번 이동한 뒤 있을 수 있는 모든 위치를 생성하는 대신 임의의 이동 횟수에 대해 할 수 있습니다.
`in3`를 보면 `moveKnight`를 세 번 사용했고 매번 가능한 모든 이전 위치를 전달하기 위해 `>>=`를 사용했다는 것을 알 수 있습니다.
그러면 더 일반화합시다.
다음과 같이 하면 됩니다.

```{.haskell:hs}
import Data.List

inMany :: Int -> KnightPos -> [KnightPos]
inMany x start = return start >>= foldr (<=<) return (replicate x moveKnight)
```

먼저 `replicate`를 사용해 함수 `moveKnight`의 복사본 `x`개를 담은 리스트를 만듭니다.
그다음 이 함수들을 모두 모나드적으로 합성하여 시작 위치를 받고 나이트를 비결정적으로 `x`번 이동시키는 함수를 얻습니다.
그다음 시작 위치를 `return`으로 원소 하나인 리스트로 만들고 함수에 전달합니다.

이제 `canReachIn3` 함수도 더 일반화할 수 있습니다.

```{.haskell:hs}
canReachIn :: Int -> KnightPos -> KnightPos -> Bool
canReachIn x start end = end `elem` inMany x start
```

## 모나드 만들기 {#making-monads}

![kewl](assets/images/for-a-few-monads-more/spearhead.png){.center width=780 height=244}

이번 절에서는 타입이 만들어지고 모나드로 식별된 뒤 적절한 `Monad` 인스턴스를 부여받는 예를 살펴봅니다.
보통 단지 모나드를 만들려는 목적으로 모나드를 만들기 시작하지는 않습니다.
대신 보통 어떤 문제의 측면을 모델링하려는 목적을 가진 타입을 만든 뒤, 나중에 그 타입이 문맥 있는 값을 나타내며 모나드처럼 동작할 수 있음을 발견하면 `Monad` 인스턴스를 부여합니다.

앞에서 살펴보았듯이 리스트는 비결정적 값을 표현하는 데 쓰입니다.
`[3,5,9]` 같은 리스트는 무엇이 될지 결정하지 못하는 하나의 비결정적 값으로 볼 수 있습니다.
`>>=`로 리스트를 함수에 전달하면 리스트에서 원소를 하나 꺼내 함수를 적용하는 모든 가능한 선택을 수행하고 그 결과 역시 리스트로 보여 줍니다.

리스트 `[3,5,9]`을 숫자 `3`, `5`, `9`가 동시에 발생하는 것으로 보면, 각 숫자가 발생할 확률에 대한 정보가 없다는 것을 알 수 있습니다.
`[3,5,9]` 같은 비결정적 값을 모델링하면서 `3`은 50%, `5`과 `9`은 각각 25% 확률로 발생한다는 사실을 표현하고 싶다면 어떨까요?
한번 해 봅시다!

리스트의 각 항목에 그 항목이 발생할 확률이라는 또 다른 값이 함께 붙어 있다고 합시다.
그렇다면 다음처럼 표현하는 것이 합리적일 것입니다:

```{.haskell:hs}
[(3,0.5),(5,0.25),(9,0.25)]
```

수학에서는 확률을 보통 백분율이 아니라 0과 1 사이의 실수로 나타냅니다.
0은 어떤 일이 일어날 가능성이 전혀 없음을, 1은 반드시 일어남을 뜻합니다.
부동소수점 수는 정밀도를 잃기 때문에 금방 복잡해질 수 있습니다. 그래서 하스켈은 정밀도를 잃지 않는 유리수 자료형을 제공합니다.
그 자료형은 `Rational`이라고 하며 `Data.Ratio`에 있습니다.
`Rational`을 만들려면 분수처럼 작성합니다.
분자와 분모는 `%`로 구분합니다.
몇 가지 예를 봅시다:

```{.haskell:hs}
ghci> 1%4
1 % 4
ghci> 1%2 + 1%2
1 % 1
ghci> 1%3 + 5%4
19 % 12
```

첫 줄은 그저 4분의 1입니다.
둘째 줄에서는 2분의 1 두 개를 더하여 1을 얻고, 셋째 줄에서는 3분의 1과 4분의 5를 더하여 12분의 19를 얻습니다.
이제 부동소수점 수를 버리고 확률에 `Rational`을 사용합시다:

```{.haskell:hs}
ghci> [(3,1%2),(5,1%4),(9,1%4)]
[(3,1 % 2),(5,1 % 4),(9,1 % 4)]
```

좋습니다. `3`은 두 번 중 한 번 발생하고 `5`와 `9`은 네 번 중 한 번씩 발생합니다.
꽤 멋지죠.

리스트에 추가 문맥을 붙였으므로 이것도 문맥을 가진 값을 표현합니다.
계속하기 전에 `newtype`으로 감쌉시다. 아무래도 인스턴스를 몇 개 만들게 될 것 같거든요.

```{.haskell:hs}
import Data.Ratio

newtype Prob a = Prob { getProb :: [(a,Rational)] } deriving Show
```

좋습니다.
이것은 펑터일까요?
리스트는 펑터이고 우리는 리스트에 무언가를 덧붙였을 뿐이므로 이것도 펑터일 것입니다.
리스트에 함수를 매핑하면 각 원소에 함수를 적용합니다.
여기서도 각 원소에 적용하되 확률은 그대로 둡니다.
인스턴스를 만들어 봅시다:

```{.haskell:hs}
instance Functor Prob where
    fmap f (Prob xs) = Prob $ map (\(x,p) -> (f x,p)) xs
```

패턴 매칭으로 `newtype`의 포장을 벗기고, 확률을 그대로 유지하며 값에 함수 `f`를 적용한 뒤 다시 감쌉니다.
잘 작동하는지 봅시다:

```{.haskell:hs}
ghci> fmap negate (Prob [(3,1%2),(5,1%4),(9,1%4)])
Prob {getProb = [(-3,1 % 2),(-5,1 % 4),(-9,1 % 4)]}
```

또한 확률의 합은 항상 `1`이 되어야 합니다.
일어날 수 있는 일이 그것뿐이라면 확률의 합이 `1` 이외의 값인 것은 말이 되지 않습니다.
뒷면이 75%, 앞면이 50% 나오는 동전은 이상한 다른 우주에서나 가능할 것 같습니다.

이제 중요한 질문입니다. 이것은 모나드일까요?
리스트가 모나드라는 점을 생각하면 이것도 모나드일 듯합니다.
우선 `return`을 생각해 봅시다.
리스트에서는 어떻게 동작하나요?
값을 받아 원소가 하나뿐인 리스트에 넣습니다.
여기서는 어떨까요?
기본 최소 문맥이어야 하므로 역시 원소 하나짜리 리스트를 만들어야 합니다.
확률은 어떨까요?
`return x`은 항상 `x`을 결과로 제시하는 모나드 값을 만들어야 하므로 확률이 `0`인 것은 말이 되지 않습니다.
언제나 그 값을 결과로 내놓아야 한다면 확률은 `1`이어야 합니다!

`>>=`은 어떨까요?
좀 까다로우니 모나드에서는 `m >>= f`이 항상 `join (fmap f m)`과 같다는 사실을 활용하여 확률 리스트의 확률 리스트를 어떻게 평탄화할지 생각해 봅시다.
예를 들어 `'a'` 또는 `'b'` 중 정확히 하나가 발생할 확률이 25%인 이 리스트를 생각해 보세요.
`'a'`과 `'b'`이 일어날 가능성은 서로 같습니다.
또 `'c'` 또는 `'d'` 중 정확히 하나가 일어날 확률은 75%입니다.
`'c'`과 `'d'` 역시 일어날 가능성이 서로 같습니다.
이 상황을 모델링한 확률 리스트의 그림입니다:

![probs](assets/images/for-a-few-monads-more/prob.png){.left width=456 height=142}

각 문자가 발생할 확률은 얼마일까요?
확률이 적힌 상자 네 개만으로 그린다면 각 확률은 얼마일까요?
이를 알아내려면 각 확률에 그 안에 들어 있는 모든 확률을 곱하면 됩니다.
2분의 1과 4분의 1을 곱하면 8분의 1이므로 `'a'`과 `'b'`는 각각 여덟 번 중 한 번 발생합니다.
4분의 3에 2분의 1을 곱하면 8분의 3이므로 `'c'`은 여덟 번 중 세 번 발생합니다.
`'d'`도 여덟 번 중 세 번 발생합니다.
모든 확률을 더하면 여전히 1입니다.

이 상황을 확률 리스트로 나타내면 다음과 같습니다:

```{.haskell:hs}
thisSituation :: Prob (Prob Char)
thisSituation = Prob
    [( Prob [('a',1%2),('b',1%2)] , 1%4 )
    ,( Prob [('c',1%2),('d',1%2)] , 3%4)
    ]
```

자료형이 `Prob (Prob Char)`임에 주목하세요.
이제 중첩 확률 리스트를 평탄화하는 방법을 알아냈으니 코드를 작성하고 `>>=`을 단순히 `join (fmap f m)`으로 작성하면 모나드가 완성됩니다!
`join`이라는 이름은 이미 사용 중이므로 `flatten`를 사용하겠습니다:

```{.haskell:hs}
flatten :: Prob (Prob a) -> Prob a
flatten (Prob xs) = Prob $ concat $ map multAll xs
    where multAll (Prob innerxs,p) = map (\(x,r) -> (x,p*r)) innerxs
```

함수 `multAll`은 확률 리스트와 그에 붙은 확률 `p`의 튜플을 받아 내부의 모든 확률에 `p`를 곱하고 항목과 확률의 쌍으로 이루어진 리스트를 반환합니다.
중첩 확률 리스트의 각 쌍에 `multAll`을 매핑한 다음 결과로 얻은 중첩 리스트를 평탄화합니다.

이제 필요한 것이 모두 갖춰졌으니 `Monad` 인스턴스를 작성할 수 있습니다!

```{.haskell:hs}
instance Monad Prob where
    return x = Prob [(x,1%1)]
    m >>= f = flatten (fmap f m)
    fail _ = Prob []
```

![ride em cowboy](assets/images/for-a-few-monads-more/ride.png){.right width=177 height=406}

어려운 일은 이미 다 했기 때문에 인스턴스는 매우 간단합니다.
리스트와 동일한 `fail` 함수도 정의했습니다. 그래서 `do` 표현식에서 패턴 매칭에 실패하면 확률 리스트의 문맥 안에서 실패가 일어납니다.

방금 만든 모나드가 모나드 법칙을 만족하는지 확인하는 것도 중요합니다.
첫 번째 법칙은 `return x >>= f`이 `f x`와 같아야 한다고 말합니다.
엄밀한 증명은 꽤 지루하겠지만, `return`으로 값을 기본 문맥에 넣은 뒤 `fmap`으로 함수를 매핑하고 결과 확률 리스트를 평탄화하면 그 함수에서 나온 모든 확률에 `return`으로 만든 확률 `1%1`이 곱해지므로 문맥에 영향을 미치지 않는다는 것을 알 수 있습니다.
`m >>= return`이 단순히 `m`과 같다는 이유도 비슷합니다.
세 번째 법칙은 `f <=< (g <=< h)`가 `(f <=< g) <=< h`과 같아야 한다고 말합니다.
확률 모나드의 토대인 리스트 모나드에서 이 법칙이 성립하고, 곱셈은 결합법칙을 만족하므로 이 법칙 역시 성립합니다.
`1%2 * (1%3 * 1%5)`은 `(1%2 * 1%3) * 1%5`와 같습니다.

이제 모나드가 생겼는데, 이것으로 무엇을 할 수 있을까요?
확률을 계산하는 데 도움을 줄 수 있습니다.
확률적 사건을 문맥이 있는 값으로 다루면 확률 모나드가 해당 확률들이 최종 결과의 확률에 반영되도록 해 줍니다.

일반 동전 두 개와 놀랍게도 열 번 중 아홉 번은 뒷면, 한 번만 앞면이 나오는 조작된 동전 하나가 있다고 합시다.
모든 동전을 한 번에 던지면 모두 뒷면이 나올 확률은 얼마일까요?
우선 일반 동전과 조작된 동전을 던지는 확률 값을 만들어 봅시다:

```{.haskell:hs}
data Coin = Heads | Tails deriving (Show, Eq)

coin :: Prob Coin
coin = Prob [(Heads,1%2),(Tails,1%2)]

loadedCoin :: Prob Coin
loadedCoin = Prob [(Heads,1%10),(Tails,9%10)]
```

마지막으로 동전을 던지는 동작입니다:

```{.haskell:hs}
import Data.List (all)

flipThree :: Prob Bool
flipThree = do
    a <- coin
    b <- coin
    c <- loadedCoin
    return (all (==Tails) [a,b,c])
```

실행해 보면 조작된 동전으로 속임수를 써도 동전 세 개가 모두 뒷면이 될 확률은 그리 높지 않음을 알 수 있습니다:

```{.haskell:hs}
ghci> getProb flipThree
[(False,1 % 40),(False,9 % 40),(False,1 % 40),(False,9 % 40),
 (False,1 % 40),(False,9 % 40),(False,1 % 40),(True,9 % 40)]
```

동전 세 개가 모두 뒷면으로 나오는 것은 마흔 번 중 아홉 번으로 25%보다 낮습니다.
우리 모나드는 모든 동전이 뒷면으로 나오지는 않는 여러 `False` 결과를 하나로 합칠 줄 모른다는 것도 알 수 있습니다.
같은 결과를 하나로 합치는 함수는 작성하기 쉬우므로 큰 문제는 아닙니다. 독자(바로 여러분!)의 연습문제로 남겨 두겠습니다.

이 절에서는 리스트에도 확률 정보를 담을 수 있다면 어떨까 하는 질문에서 시작해 자료형을 만들고, 모나드를 알아보고, 마침내 인스턴스를 만들어 활용해 보았습니다.
정말 근사하다고 생각합니다!
이제 모나드와 그 의미를 꽤 잘 이해했을 것입니다.

