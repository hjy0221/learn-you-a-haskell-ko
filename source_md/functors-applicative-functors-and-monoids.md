---
chapter: 11
title: "펑터, 애플리케이티브 펑터와 모노이드"
---

하스켈은 순수성, 고차 함수, 매개변수화된 대수적 데이터 타입, 타입 클래스의 조합으로 다른 언어에서 가능한 것보다 훨씬 높은 수준의 다형성을 구현할 수 있습니다.
타입이 거대한 타입 계층 구조에 속한다고 생각할 필요가 없습니다.
대신 타입이 어떤 역할을 할 수 있는지 생각하고 적절한 타입 클래스와 연결합니다.
`Int`는 다양한 역할을 할 수 있습니다.
동등성을 비교할 수 있는 것, 순서를 정할 수 있는 것, 열거할 수 있는 것 등으로 동작합니다.

타입 클래스는 열려 있습니다. 즉 직접 데이터 타입을 정의하고 어떤 역할을 할 수 있을지 생각한 뒤 그 동작을 정의하는 타입 클래스와 연결할 수 있습니다.
그 덕분에, 그리고 타입 선언만으로 함수에 대해 많은 것을 알 수 있게 해 주는 하스켈의 훌륭한 타입 시스템 덕분에 매우 일반적이고 추상적인 동작을 정의하는 타입 클래스를 정의할 수 있습니다.
두 값이 같은지 검사하거나 어떤 순서 관계로 두 값을 비교하는 연산을 정의하는 타입 클래스를 만났습니다.
매우 추상적이고 우아한 동작이지만 평생 대부분의 시간 그런 것을 다뤄 왔기 때문에 별로 특별하다고 생각하지는 않습니다.
최근에는 기본적으로 매핑이 가능한 것들인 펑터를 만났습니다.
타입 클래스가 설명할 수 있는 유용하면서도 상당히 추상적인 성질의 예입니다.
이 장에서는 펑터를 좀 더 자세히 살펴보고 애플리케이티브 펑터라는 조금 더 강력하고 유용한 버전의 펑터도 알아봅니다.
또한 양말과 약간 비슷한 모노이드도 살펴보겠습니다.

## 펑터 다시 보기 {#functors-redux}

![frogs dont even need money](assets/images/functors-applicative-functors-and-monoids/frogtor.png){.right width=369 height=243}

이미 [their own little section](making-our-own-types-and-typeclasses.html#the-functor-typeclass)에서 펑터를 이야기했습니다.
아직 읽지 않았다면 지금 또는 시간이 더 있을 때 훑어보는 것이 좋을 것입니다.
아니면 그냥 읽은 척해도 됩니다.

그래도 간단히 복습해 봅시다. 펑터는 리스트, `Maybe`, 트리 등 매핑을 적용할 수 있는 것들입니다.
하스켈에서는 타입 클래스 `Functor`로 기술하며, 타입 클래스 메서드는 `fmap` 하나뿐이고 타입은 `fmap :: (a -> b) -> f a -> f b`입니다.
즉 `a`를 받아 `b`를 반환하는 함수와 `a` 하나(또는 여러 개)가 들어 있는 상자를 주면 `b` 하나(또는 여러 개)가 든 상자를 주겠다는 뜻입니다.
말하자면 상자 안의 원소에 함수를 적용합니다.

::: {.hintbox}
**조언 한마디.**
펑터의 동작을 직관적으로 이해하는 데 상자 비유를 사용할 때가 많고 나중에는 애플리케이티브 펑터와 모나드에도 같은 비유를 사용할 것입니다.
처음 펑터를 이해하는 데 도움이 되는 괜찮은 비유지만 너무 문자 그대로 받아들이지는 마세요. 일부 펑터에 대해서는 상자 비유를 무리하게 확장해야 겨우 적용되기 때문입니다.
펑터가 무엇인지 나타내는 더 정확한 용어는 *계산 문맥(computational context)*입니다.
문맥은 계산의 값이 있을 수도 있고 계산에 실패했을 수도 있다거나(`Maybe`와 `Either a`), 값이 여러 개일 수도 있다거나(리스트) 하는 것들입니다.
:::

타입 생성자를 `Functor`의 인스턴스로 만들려면 카인드가 `* -> *`이어야 합니다. 즉 정확히 하나의 구체적 타입을 타입 매개변수로 받아야 합니다.
예를 들어 `Maybe`는 타입 매개변수 하나를 받아 `Maybe Int`나 `Maybe String` 같은 구체적 타입을 생성하므로 인스턴스로 만들 수 있습니다.
`Either`처럼 타입 생성자가 매개변수 두 개를 받는다면 타입 매개변수 하나만 받도록 타입 생성자를 부분 적용해야 합니다.
따라서 `instance Functor Either where`라고 쓸 수 없지만 `instance Functor (Either a) where`라고 쓸 수 있고, `fmap`가 오직 `Either a`에 대해서만 정의된다고 상상하면 타입 선언은 `fmap :: (b -> c) -> Either a b -> Either a c`이 됩니다.
보시다시피 `Either a` 부분은 고정되어 있습니다. `Either a`은 타입 매개변수를 하나만 받지만 `Either`는 둘을 받으므로 `fmap :: (b -> c) -> Either b -> Either c`는 말이 되지 않기 때문입니다.

지금까지 `[]`, `Maybe`, `Either a`, 그리고 직접 만들었던 `Tree` 타입 등 많은 타입(정확히는 타입 생성자)이 `Functor`의 인스턴스라는 것을 배웠습니다.
어떻게 그 위에 함수를 매핑하여 멋지게 활용하는지도 보았습니다.
이 절에서는 펑터의 두 가지 인스턴스, 즉 `IO`와 `(->) r`를 더 살펴보겠습니다.

어떤 값의 타입이 가령 `IO String`이라면 실행했을 때 실제 세계로 나가서 문자열을 얻고 그 문자열을 결과로 내놓는 I/O 액션이라는 뜻입니다.
`do` 문법에서 `<-`를 사용하여 결과를 이름에 바인딩할 수 있습니다.
I/O 액션은 작은 발이 달려 외부 세계에서 어떤 값을 가져다주는 상자와 비슷하다고 이야기했습니다.
가져온 것을 검사할 수 있지만 검사한 뒤에는 값을 다시 `IO`로 감싸야 합니다.
이 작은 발이 달린 상자라는 비유로 생각하면 `IO`가 어떤 방식으로 펑터처럼 동작하는지 알 수 있습니다.

`IO`가 어떻게 `Functor`의 인스턴스가 되는지 알아봅시다.
I/O 액션에 함수를 `fmap`할 때는 원래와 같은 일을 하지만 결과값에는 함수가 적용된 I/O 액션을 돌려받고자 합니다.

```{.haskell:hs}
instance Functor IO where
    fmap f action = do
        result <- action
        return (f result)
```

I/O 액션에 무엇인가를 매핑한 결과는 I/O 액션이므로 처음부터 `do` 문법으로 두 액션을 연결하여 새 액션을 만듭니다.
`fmap` 구현에서는 먼저 원래 I/O 액션을 수행하고 결과를 `result`라고 부르는 새 I/O 액션을 만듭니다.
그런 다음 `return (f result)`를 실행합니다.
아시다시피 `return`은 아무 일도 하지 않고 어떤 값을 결과로 내놓기만 하는 I/O 액션을 만드는 함수입니다.
`do` 블록이 만들어 내는 액션은 항상 마지막 액션의 결과값을 가집니다.
그래서 return으로 실제로 아무 일도 하지 않고 `f result`를 새 I/O 액션의 결과로 내놓기만 하는 I/O 액션을 만듭니다.

직관을 기르기 위해 이것을 가지고 놀아 봅시다.
실제로 아주 간단합니다.
이 코드를 보세요.

```{.haskell:hs}
main = do line <- getLine
          let line' = reverse line
          putStrLn $ "You said " ++ line' ++ " backwards!"
          putStrLn $ "Yes, you really said" ++ line' ++ " backwards!"
```

사용자에게 한 줄을 입력하게 하고 그것을 역순으로 바꾸어 돌려줍니다.
`fmap`를 사용하면 이렇게 다시 작성할 수 있습니다.

```{.haskell:hs}
main = do line <- fmap reverse getLine
          putStrLn $ "You said " ++ line ++ " backwards!"
          putStrLn $ "Yes, you really said" ++ line ++ " backwards!"
```

![w00ooOoooOO](assets/images/functors-applicative-functors-and-monoids/alien.png){.left width=262 height=212}

`Just "blah"`에 `fmap`로 `reverse`를 매핑해 `Just "halb"`를 얻는 것처럼, `getLine`에 `fmap`로 `reverse`를 매핑할 수 있습니다.
`getLine`은 타입이 `IO String`인 I/O 액션이고 여기에 `reverse`를 매핑하면 실제 세계로 나가 한 줄을 가져온 뒤 그 결과에 `reverse`를 적용하는 I/O 액션을 얻습니다.
`Maybe` 상자 안에 있는 것에 함수를 적용하듯 `IO` 상자 안에 있는 것에도 함수를 적용할 수 있습니다. 다만 실제 세계로 나가 어떤 것을 가져와야 할 뿐입니다.
그런 다음 `<-`로 이름에 바인딩하면 그 이름은 이미 `reverse`가 적용된 결과를 나타냅니다.

I/O 액션 `fmap (++"!") getLine`은 `getLine`과 똑같이 동작하되 결과에는 항상 `"!"`가 덧붙습니다!

`fmap`의 타입을 `IO`로 한정하면 `fmap :: (a -> b) -> IO a -> IO b`이 됩니다.
`fmap`는 함수와 I/O 액션을 받아 원래 것과 같지만 포함된 결과에 함수가 적용되는 새 I/O 액션을 반환합니다.

I/O 액션의 결과를 어떤 이름에 바인딩해서 함수를 적용하고 또 다른 이름으로 부르기만 한다면 더 보기 좋은 `fmap` 사용을 고려하세요.
펑터 내부의 데이터에 여러 변환을 적용하고 싶다면 최상위 수준에서 직접 함수를 선언하거나 람다 함수를 만들거나, 가장 이상적으로는 함수 합성을 사용하세요.

```{.haskell:hs}
import Data.Char
import Data.List

main = do line <- fmap (intersperse '-' . reverse . map toUpper) getLine
          putStrLn line
```

```{.plain}
$ runhaskell fmapping_io.hs
hello there
E-R-E-H-T- -O-L-L-E-H
```

아마 아시겠지만 `intersperse '-' . reverse . map toUpper`은 문자열을 받아 `toUpper`를 매핑하고, 결과에 `reverse`를 적용한 뒤 또 그 결과에 `intersperse '-'`를 적용하는 함수입니다.
`(\xs -> intersperse '-' (reverse (map toUpper xs)))`라고 쓰는 것과 같지만 더 보기 좋습니다.

지금까지 계속 다뤄 왔지만 `Functor`인 줄 몰랐던 또 다른 `Functor` 인스턴스는 `(->) r`입니다.
`(->) r`가 도대체 무엇인지 약간 혼란스러울 것입니다.
함수 타입 `r -> a`는 `(->) r a`으로 다시 쓸 수 있습니다. `2 + 3`을 `(+) 2 3`로 쓸 수 있는 것과 비슷합니다.
`(->) r a`으로 보면 `(->)`에 대한 관점이 조금 달라집니다. `Either`처럼 타입 매개변수를 두 개 받는 타입 생성자일 뿐이기 때문입니다.
그러나 `Functor`의 인스턴스로 만들려면 타입 생성자가 정확히 하나의 타입 매개변수를 받아야 한다고 했음을 기억하세요.
따라서 `(->)`을 `Functor`의 인스턴스로 만들 수는 없지만 `(->) r`로 부분 적용하면 아무런 문제가 없습니다.
문법에서 섹션으로 타입 생성자를 부분 적용할 수 있다면(`+`를 `(2+)`로 부분 적용하는 것처럼, 이는 `(+) 2`와 같습니다), `(->) r`를 `(r ->)`으로 쓸 수 있을 것입니다.
함수가 어떻게 펑터가 될까요?
`Control.Monad.Instances`에 있는 구현을 살펴봅시다.

::: {.hintbox}
보통 무엇이든 받아 무엇이든 반환하는 함수를 `a -> b`로 표시합니다.
`r -> a`도 같은 뜻이며 타입 변수에 다른 문자를 사용했을 뿐입니다.
:::

```{.haskell:hs}
instance Functor ((->) r) where
    fmap f g = (\x -> f (g x))
```

문법이 허용한다면 다음과 같이 쓸 수도 있었을 것입니다.

```{.haskell:hs}
instance Functor (r ->) where
    fmap f g = (\x -> f (g x))
```

하지만 허용하지 않으므로 앞의 방식으로 써야 합니다.

우선 `fmap`의 타입을 생각해 봅시다.
`fmap :: (a -> b) -> f a -> f b`입니다.
이제 펑터 인스턴스 역할을 하는 모든 `f`를 머릿속에서 `(->) r`로 바꿔 봅시다.
이 특정 인스턴스에서 `fmap`가 어떻게 동작해야 하는지 보기 위해서입니다.
`fmap :: (a -> b) -> ((->) r a) -> ((->) r b)`을 얻습니다.
이제 `(->) r a`와 `(-> r b)` 타입을 평소 함수에 하듯 중위 표기인 `r -> a`와 `r -> b`로 쓸 수 있습니다.
이제 `fmap :: (a -> b) -> (r -> a) -> (r -> b)`을 얻습니다.

음, 좋습니다.
`Maybe`에 함수를 매핑하면 `Maybe`를 만들어 내고 리스트에 함수를 매핑하면 리스트를 만들어 내듯, 함수에 함수를 매핑하면 함수가 나와야 합니다.
이 인스턴스의 타입 `fmap :: (a -> b) -> (r -> a) -> (r -> b)`은 무엇을 알려 줄까요?
`a`에서 `b`로 가는 함수와 `r`에서 `a`로 가는 함수를 받아 `r`에서 `b`로 가는 함수를 반환한다는 것을 알 수 있습니다.
무엇이 떠오르나요?
네!
함수 합성입니다!
`r -> a`의 출력을 `a -> b`의 입력으로 연결하여 함수 `r -> b`를 얻는데, 이것이 바로 함수 합성입니다.
위의 인스턴스 정의를 살펴보면 단순한 함수 합성임을 알 수 있습니다.
이 인스턴스를 다음과 같이 작성할 수도 있습니다.

```{.haskell:hs}
instance Functor ((->) r) where
    fmap = (.)
```

함수에 `fmap`를 사용하는 것이 그냥 합성이라는 놀라운 사실이 꽤 명백해집니다.
인스턴스가 정의된 곳이므로 `:m + Control.Monad.Instances`를 실행한 후 함수에 매핑을 적용해 봅시다.

```{.haskell:hs}
ghci> :t fmap (*3) (+100)
fmap (*3) (+100) :: (Num a) => a -> a
ghci> fmap (*3) (+100) 1
303
ghci> (*3) `fmap` (+100) $ 1
303
ghci> (*3) . (+100) $ 1
303
ghci> fmap (show . (*3)) (*100) 1
"300"
```

`fmap`를 중위 함수로 호출하면 `.`과의 유사성이 분명해집니다.
두 번째 입력 줄에서는 `(+100)`에 `(*3)`을 매핑합니다. 입력을 받아 `(+100)`을 호출한 뒤 그 결과에 `(*3)`을 호출하는 함수가 나옵니다.
그 함수를 `1`로 호출합니다.

상자 비유는 여기서 어떻게 성립할까요?
좀 확장해서 생각하면 성립합니다.
`Just 3`에 `fmap (+3)`을 사용하면 `Maybe`를 함수 `(+3)`를 적용할 내용물이 담긴 상자로 상상하기 쉽습니다.
하지만 `fmap (*3) (+100)`를 할 때는 어떨까요?
함수 `(+100)`를 결국 얻을 결과가 담긴 상자라고 생각할 수 있습니다.
I/O 액션을 실제 세계로 나가 어떤 결과를 가져오는 상자로 볼 수 있는 것과 비슷합니다.
`(+100)`에 `fmap (*3)`을 사용하면 `(+100)`처럼 동작하지만 결과를 내놓기 전에 그 결과에 `(*3)`을 적용하는 또 다른 함수를 만듭니다.
이제 함수에 대해서는 `fmap`가 `.`과 정확히 같은 역할을 하는 것을 알 수 있습니다.

함수에 `fmap`를 사용하면 함수 합성이라는 사실은 지금 당장은 그렇게 유용하지 않지만 적어도 아주 흥미롭습니다.
또 사고 방식을 조금 바꿔 상자보다는 계산에 가까운 것들(`IO`와 `(->) r`)도 펑터가 될 수 있음을 보여 줍니다.
계산에 함수를 매핑하면 동일한 계산을 하되 그 계산의 결과에 함수로 변형을 가합니다.

![lifting a function is easier than lifting a million pounds](assets/images/functors-applicative-functors-and-monoids/lifter.png){.right width=443 height=450}

`fmap`가 따라야 할 규칙으로 넘어가기 전에 `fmap`의 타입을 다시 생각해 봅시다.
타입은 `fmap :: (a -> b) -> f a -> f b`입니다.
클래스 제약 `(Functor f) =>`가 빠져 있지만 이미 펑터에 대한 이야기이므로 `f`가 무엇을 나타내는지 알고 있기에 간결성을 위해 생략했습니다.
처음 [curried functions](higher-order-functions.html#curried-functions)(커링된 함수)를 배울 때 하스켈의 모든 함수는 실제로 매개변수를 하나만 받는다고 했습니다.
함수 `a -> b -> c`는 실제로 `a` 타입 매개변수를 하나만 받은 뒤 `b -> c` 함수를 반환하며, 이 함수는 매개변수를 하나 받고 `c`를 반환합니다.
그래서 함수에 매개변수를 너무 적게 주어 호출하면(즉 부분 적용하면) 생략한 수만큼의 매개변수를 받는 함수를 돌려받습니다(함수가 여러 매개변수를 받는다고 생각한다면요).
따라서 `a -> b -> c`는 커링이 더 잘 드러나도록 `a -> (b -> c)`로 쓸 수 있습니다.

같은 맥락에서 `fmap :: (a -> b) -> (f a -> f b)`이라고 쓰면 `fmap`를 함수와 펑터를 받아 펑터를 반환하는 함수가 아니라 함수를 받아 이전 함수와 같지만 펑터를 인자로 받아 펑터를 반환하는 새 함수를 만드는 함수로 볼 수 있습니다.
`a -> b` 함수를 받아 `f a -> f b` 함수를 반환합니다.
이를 함수의 *리프팅(lifting)*이라고 부릅니다.
GHCi의 `:t` 명령으로 이 개념을 가지고 놀아 봅시다.

```{.haskell:hs}
ghci> :t fmap (*2)
fmap (*2) :: (Num a, Functor f) => f a -> f a
ghci> :t fmap (replicate 3)
fmap (replicate 3) :: (Functor f) => f a -> f [a]
```

표현식 `fmap (*2)`는 숫자에 대한 펑터 `f`를 받아 숫자에 대한 펑터를 반환하는 함수입니다.
그 펑터는 리스트, `Maybe`, `Either String` 등 무엇이든 될 수 있습니다.
표현식 `fmap (replicate 3)`는 임의의 타입에 대한 펑터를 받아 그 타입 원소의 리스트에 대한 펑터를 반환합니다.

::: {.hintbox}
*숫자에 대한 펑터*라고 하면 *숫자를 담고 있는 펑터*라고 생각할 수 있습니다.
앞의 표현이 조금 더 멋지고 기술적으로 정확하지만 뒤의 표현이 대개 이해하기 더 쉽습니다.
:::

예를 들어 `fmap (++"!")`을 부분 적용한 다음 GHCi에서 이름에 바인딩하면 더욱 분명합니다.

`fmap`는 함수와 펑터를 받아 펑터에 그 함수를 매핑하는 함수로 생각할 수도 있고, 함수를 받아 펑터에 작용하도록 그 함수를 리프팅하는 함수로 생각할 수도 있습니다.
두 관점 모두 올바르며 하스켈에서는 동등합니다.

타입 `fmap (replicate 3) :: (Functor f) => f a -> f [a]`은 그 함수가 모든 펑터에서 동작한다는 뜻입니다.
정확히 무엇을 수행하는지는 어떤 펑터에 사용하는지에 따라 달라집니다.
리스트에 `fmap (replicate 3)`을 사용하면 리스트의 `fmap` 구현인 `map`가 선택됩니다.
`Maybe a`에 사용하면 `Just` 내부의 값에 `replicate 3`을 적용하거나, `Nothing`이라면 `Nothing` 그대로 남습니다.

```{.haskell:hs}
ghci> fmap (replicate 3) [1,2,3,4]
[[1,1,1],[2,2,2],[3,3,3],[4,4,4]]
ghci> fmap (replicate 3) (Just 4)
Just [4,4,4]
ghci> fmap (replicate 3) (Right "blah")
Right ["blah","blah","blah"]
ghci> fmap (replicate 3) Nothing
Nothing
ghci> fmap (replicate 3) (Left "foo")
Left "foo"
```

다음으로 **펑터 법칙**을 살펴보겠습니다.
어떤 것이 펑터이기 위해서는 일정한 법칙을 만족해야 합니다.
모든 펑터는 펑터다운 특정 성질과 동작을 나타내야 합니다.
함수를 매핑할 수 있는 것으로서 신뢰할 수 있게 동작해야 합니다.
펑터에 `fmap`를 호출하면 그 펑터에 함수를 매핑하기만 해야 하며 그 이상은 하지 않아야 합니다.
이 동작은 펑터 법칙에 기술되어 있습니다.
`Functor`의 모든 인스턴스가 지켜야 하는 법칙은 두 가지입니다.
하스켈이 자동으로 강제하지 않으므로 직접 검사해야 합니다.

**첫 번째 펑터 법칙은 펑터에 `id` 함수를 매핑하면 돌려받는 펑터가 원래 펑터와 같아야 한다는 것입니다.**
조금 더 형식적으로 쓰면 `fmap id = id`{.label .law}이라는 뜻입니다.
따라서 근본적으로 펑터에 `fmap id`를 하는 것은 펑터에 그냥 `id`를 호출하는 것과 같아야 한다는 말입니다.
`id`는 인자를 변경하지 않고 그대로 반환하는 항등 함수임을 기억하세요.
`\x -> x`로도 쓸 수 있습니다.
펑터를 함수가 매핑될 수 있는 것으로 본다면 `fmap id = id`{.label .law} 법칙은 다소 자명해 보입니다.

몇 가지 펑터 값에 이 법칙이 성립하는지 살펴봅시다.

```{.haskell:hs}
ghci> fmap id (Just 3)
Just 3
ghci> id (Just 3)
Just 3
ghci> fmap id [1..5]
[1,2,3,4,5]
ghci> id [1..5]
[1,2,3,4,5]
ghci> fmap id []
[]
ghci> fmap id Nothing
Nothing
```

예를 들어 `Maybe`에 대한 `fmap` 구현을 보면 첫 번째 펑터 법칙이 성립하는 이유를 알아낼 수 있습니다.

```{.haskell:hs}
instance Functor Maybe where
    fmap f (Just x) = Just (f x)
    fmap f Nothing = Nothing
```

`id`가 구현에서 매개변수 `f`의 역할을 한다고 상상해 봅시다.
`Just x`에 `fmap id`를 수행하면 결과는 `Just (id x)`이고, `id`는 인자를 그대로 반환하므로 `Just (id x)`이 `Just x`와 같다고 추론할 수 있습니다.
이제 `Just` 값 생성자로 만들어진 `Maybe` 값에 `id`를 매핑하면 같은 값을 돌려받음을 알았습니다.

`Nothing` 값에 `id`를 매핑하면 같은 값이 반환된다는 점은 자명합니다.
따라서 `fmap` 구현의 두 등식에서 `fmap id = id` 법칙이 성립하는 것을 확인할 수 있습니다.

![justice is blind, but so is my dog](assets/images/functors-applicative-functors-and-monoids/justice.png){.left width=345 height=428}


**두 번째 법칙은 두 함수를 합성한 후 그 결과 함수를 펑터에 매핑하는 것이 펑터에 한 함수를 먼저 매핑하고 다른 하나를 매핑하는 것과 같아야 한다는 것입니다.**
형식적으로 쓰면 `fmap (f . g) = fmap f . fmap g`{.label .law}이라는 뜻입니다.
다르게 쓰면 임의의 펑터 *F*에 대해 `fmap (f . g) F = fmap f (fmap g F)`{.label .law}이 성립해야 합니다.

어떤 타입이 두 펑터 법칙을 모두 지킨다는 것을 보일 수 있다면 매핑에 관해 다른 펑터와 동일한 근본적 동작을 한다고 믿을 수 있습니다.
`fmap`를 사용하면 내부에서 매핑 외의 다른 일은 일어나지 않으며 매핑이 가능한 것, 즉 펑터처럼 동작한다는 사실을 알 수 있습니다.
해당 타입에 대한 `fmap` 구현을 살펴보고 `Maybe`가 첫 번째 법칙을 지키는지 검사할 때 사용한 방법으로 두 번째 법칙이 성립하는 방식을 알아낼 수 있습니다.

If you want, we can check out how the second functor law holds for `Maybe`.
If we do `fmap (f . g)` over `Nothing`, we get `Nothing`, because doing a `fmap` with any function over `Nothing` returns `Nothing`.
If we do `fmap f (fmap g Nothing)`, we get `Nothing`, for the same reason.
OK, seeing how the second law holds for `Maybe` if it's a `Nothing` value is pretty easy, almost trivial.

How about if it's a <code>Just *something*</code> value?
Well, if we do `fmap (f . g) (Just x)`, we see from the implementation that it's implemented as `Just ((f . g) x)`, which is, of course, `Just (f (g x))`.
If we do `fmap f (fmap g (Just x))`, we see from the implementation that `fmap g (Just x)` is `Just (g x)`.
Ergo, `fmap f (fmap g (Just x))` equals `fmap f (Just (g x))` and from the implementation we see that this equals `Just (f (g x))`.

If you're a bit confused by this proof, don't worry.
Be sure that you understand how [function composition](higher-order-functions.html#composition) works.
Many times, you can intuitively see how these laws hold because the types act like containers or functions.
You can also just try them on a bunch of different values of a type and be able to say with some certainty that a type does indeed obey the laws.

Let's take a look at a pathological example of a type constructor being an instance of the `Functor` typeclass but not really being a functor, because it doesn't satisfy the laws.
Let's say that we have a type:

```{.haskell:hs}
data CMaybe a = CNothing | CJust Int a deriving (Show)
```

The C here stands for *counter*.
It's a data type that looks much like `Maybe a`, only the `Just` part holds two fields instead of one.
The first field in the `CJust` value constructor will always have a type of `Int`, and it will be some sort of counter and the second field is of type `a`, which comes from the type parameter and its type will, of course, depend on the concrete type that we choose for `CMaybe a`.
Let's play with our new type to get some intuition for it.

```{.haskell:hs}
ghci> CNothing
CNothing
ghci> CJust 0 "haha"
CJust 0 "haha"
ghci> :t CNothing
CNothing :: CMaybe a
ghci> :t CJust 0 "haha"
CJust 0 "haha" :: CMaybe [Char]
ghci> CJust 100 [1,2,3]
CJust 100 [1,2,3]
```

If we use the `CNothing` constructor, there are no fields, and if we use the `CJust` constructor, the first field is an integer and the second field can be any type.
Let's make this an instance of `Functor` so that every time we use `fmap`, the function gets applied to the second field, whereas the first field gets increased by 1.

```{.haskell:hs}
instance Functor CMaybe where
    fmap f CNothing = CNothing
    fmap f (CJust counter x) = CJust (counter+1) (f x)
```

This is kind of like the instance implementation for `Maybe`, except that when we do `fmap` over a value that doesn't represent an empty box (a `CJust` value), we don't just apply the function to the contents, we also increase the counter by 1.
Everything seems cool so far, we can even play with this a bit:

```{.haskell:hs}
ghci> fmap (++"ha") (CJust 0 "ho")
CJust 1 "hoha"
ghci> fmap (++"he") (fmap (++"ha") (CJust 0 "ho"))
CJust 2 "hohahe"
ghci> fmap (++"blah") CNothing
CNothing
```

Does this obey the functor laws?
In order to see that something doesn't obey a law, it's enough to find just one counter-example.

```{.haskell:hs}
ghci> fmap id (CJust 0 "haha")
CJust 1 "haha"
ghci> id (CJust 0 "haha")
CJust 0 "haha"
```

Ah!
We know that the first functor law states that if we map `id` over a functor, it should be the same as just calling `id` with the same functor, but as we've seen from this example, this is not true for our `CMaybe` functor.
Even though it's part of the `Functor` typeclass, it doesn't obey the functor laws and is therefore not a functor.
If someone used our `CMaybe` type as a functor, they would expect it to obey the functor laws like a good functor.
But `CMaybe` fails at being a functor even though it pretends to be one, so using it as a functor might lead to some faulty code.
When we use a functor, it shouldn't matter if we first compose a few functions and then map them over the functor or if we just map each function over a functor in succession.
But with `CMaybe`, it matters, because it keeps track of how many times it's been mapped over.
Not cool!
If we wanted `CMaybe` to obey the functor laws, we'd have to make it so that the `Int` field stays the same when we use `fmap`.

At first, the functor laws might seem a bit confusing and unnecessary, but then we see that if we know that a type obeys both laws, we can make certain assumptions about how it will act.
If a type obeys the functor laws, we know that calling `fmap` on a value of that type will only map the function over it, nothing more.
This leads to code that is more abstract and extensible, because we can use laws to reason about behaviors that any functor should have and make functions that operate reliably on any functor.

All the `Functor` instances in the standard library obey these laws, but you can check for yourself if you don't believe me.
And the next time you make a type an instance of `Functor`, take a minute to make sure that it obeys the functor laws.
Once you've dealt with enough functors, you kind of intuitively see the properties and behaviors that they have in common and it's not hard to intuitively see if a type obeys the functor laws.
But even without the intuition, you can always just go over the implementation line by line and see if the laws hold or try to find a counter-example.

We can also look at functors as things that output values in a context.
For instance, `Just 3` outputs the value `3` in the context that it might or not output any values at all.
`[1,2,3]` outputs three values---`1`, `2`, and `3`, the context is that there may be multiple values or no values.
The function `(+3)` will output a value, depending on which parameter it is given.

If you think of functors as things that output values, you can think of mapping over functors as attaching a transformation to the output of the functor that changes the value.
When we do `fmap (+3) [1,2,3]`, we attach the transformation `(+3)` to the output of `[1,2,3]`, so whenever we look at a number that the list outputs, `(+3)` will be applied to it.
Another example is mapping over functions.
When we do `fmap (+3) (*3)`, we attach the transformation `(+3)` to the eventual output of `(*3)`.
Looking at it this way gives us some intuition as to why using `fmap` on functions is just composition (`fmap (+3) (*3)` equals `(+3) . (*3)`, which equals `\x -> ((x*3)+3)`), because we take a function like `(*3)` then we attach the transformation `(+3)` to its output.
The result is still a function, only when we give it a number, it will be multiplied by three and then it will go through the attached transformation where it will be added to three.
This is what happens with composition.

## Applicative functors {#applicative-functors}

![disregard this analogy](assets/images/functors-applicative-functors-and-monoids/present.png){.right width=302 height=284}

In this section, we'll take a look at applicative functors, which are beefed up functors, represented in Haskell by the `Applicative` typeclass, found in the `Control.Applicative` module.

As you know, functions in Haskell are curried by default, which means that a function that seems to take several parameters actually takes just one parameter and returns a function that takes the next parameter and so on.
If a function is of type `a -> b -> c`, we usually say that it takes two parameters and returns a `c`, but actually it takes an `a` and returns a function `b -> c`.
That's why we can call a function as `f x y` or as `(f x) y`.
This mechanism is what enables us to partially apply functions by just calling them with too few parameters, which results in functions that we can then pass on to other functions.

So far, when we were mapping functions over functors, we usually mapped functions that take only one parameter.
But what happens when we map a function like `*`, which takes two parameters, over a functor?
Let's take a look at a couple of concrete examples of this.
If we have `Just 3` and we do `fmap (*) (Just 3)`, what do we get?
From the instance implementation of `Maybe` for `Functor`, we know that if it's a <code>Just *something*</code> value, it will apply the function to the <code>*something*</code> inside the `Just`.
Therefore, doing `fmap (*) (Just 3)` results in `Just ((*) 3)`, which can also be written as `Just (* 3)` if we use sections.
Interesting!
We get a function wrapped in a `Just`!

```{.haskell:hs}
ghci> :t fmap (++) (Just "hey")
fmap (++) (Just "hey") :: Maybe ([Char] -> [Char])
ghci> :t fmap compare (Just 'a')
fmap compare (Just 'a') :: Maybe (Char -> Ordering)
ghci> :t fmap compare "A LIST OF CHARS"
fmap compare "A LIST OF CHARS" :: [Char -> Ordering]
ghci> :t fmap (\x y z -> x + y / z) [3,4,5,6]
fmap (\x y z -> x + y / z) [3,4,5,6] :: (Fractional a) => [a -> a -> a]
```

If we map `compare`, which has a type of `(Ord a) => a -> a -> Ordering` over a list of characters, we get a list of functions of type `Char -> Ordering`, because the function `compare` gets partially applied with the characters in the list.
It's not a list of `(Ord a) => a -> Ordering` function, because the first `a` that got applied was a `Char` and so the second `a` has to decide to be of type `Char`.

We see how by mapping "multi-parameter" functions over functors, we get functors that contain functions inside them.
So now what can we do with them?
Well for one, we can map functions that take these functions as parameters over them, because whatever is inside a functor will be given to the function that we're mapping over it as a parameter.

```{.haskell:hs}
ghci> let a = fmap (*) [1,2,3,4]
ghci> :t a
a :: [Integer -> Integer]
ghci> fmap (\f -> f 9) a
[9,18,27,36]
```

But what if we have a functor value of `Just (3 *)` and a functor value of `Just 5` and we want to take out the function from `Just (3 *)` and map it over `Just 5`?
With normal functors, we're out of luck, because all they support is just mapping normal functions over existing functors.
Even when we mapped `\f -> f 9` over a functor that contained functions inside it, we were just mapping a normal function over it.
But we can't map a function that's inside a functor over another functor with what `fmap` offers us.
We could pattern-match against the `Just` constructor to get the function out of it and then map it over `Just 5`, but we're looking for a more general and abstract way of doing that, which works across functors.

Meet the `Applicative` typeclass.
It lies in the `Control.Applicative` module and it defines two methods, `pure` and `<*>`.
It doesn't provide a default implementation for any of them, so we have to define them both if we want something to be an applicative functor.
The class is defined like so:

```{.haskell:hs}
class (Functor f) => Applicative f where
    pure :: a -> f a
    (<*>) :: f (a -> b) -> f a -> f b
```

This simple three line class definition tells us a lot!
Let's start at the first line.
It starts the definition of the `Applicative` class and it also introduces a class constraint.
It says that if we want to make a type constructor part of the `Applicative` typeclass, it has to be in `Functor` first.
That's why if we know that if a type constructor is part of the `Applicative` typeclass, it's also in `Functor`, so we can use `fmap` on it.

The first method it defines is called `pure`.
Its type declaration is `pure :: a -> f a`.
`f` plays the role of our applicative functor instance here.
Because Haskell has a very good type system and because everything a function can do is take some parameters and return some value, we can tell a lot from a type declaration and this is no exception.
`pure` should take a value of any type and return an applicative functor with that value inside it.
When we say *inside it*, we're using the box analogy again, even though we've seen that it doesn't always stand up to scrutiny.
But the `a -> f a` type declaration is still pretty descriptive.
We take a value and we wrap it in an applicative functor that has that value as the result inside it.

A better way of thinking about `pure` would be to say that it takes a value and puts it in some sort of default (or pure) context---a minimal context that still yields that value.

The `<*>` function is really interesting.
It has a type declaration of `f (a -> b) -> f a -> f b`.
Does this remind you of anything?
Of course, `fmap :: (a -> b) -> f a -> f b`.
It's a sort of beefed up `fmap`.
Whereas `fmap` takes a function and a functor and applies the function inside the functor, `<*>` takes a functor that has a function in it and another functor and sort of extracts that function from the first functor and then maps it over the second one.
When I say *extract*, I actually sort of mean *run* and then extract, maybe even *sequence*.
We'll see why soon.

Let's take a look at the `Applicative` instance implementation for `Maybe`.

```{.haskell:hs}
instance Applicative Maybe where
    pure = Just
    Nothing <*> _ = Nothing
    (Just f) <*> something = fmap f something
```

Again, from the class definition we see that the `f` that plays the role of the applicative functor should take one concrete type as a parameter, so we write `instance Applicative Maybe where` instead of writing `instance Applicative (Maybe a) where`.

First off, `pure`.
We said earlier that it's supposed to take something and wrap it in an applicative functor.
We wrote `pure = Just`, because value constructors like `Just` are normal functions.
We could have also written `pure x = Just x`.

Next up, we have the definition for `<*>`.
We can't extract a function out of a `Nothing`, because it has no function inside it.
So we say that if we try to extract a function from a `Nothing`, the result is a `Nothing`.
If you look at the class definition for `Applicative`, you'll see that there's a `Functor` class constraint, which means that we can assume that both of `<*>`'s parameters are functors.
If the first parameter is not a `Nothing`, but a `Just` with some function inside it, we say that we then want to map that function over the second parameter.
This also takes care of the case where the second parameter is `Nothing`, because doing `fmap` with any function over a `Nothing` will return a `Nothing`.

So for `Maybe`, `<*>` extracts the function from the left value if it's a `Just` and maps it over the right value.
If any of the parameters is `Nothing`, `Nothing` is the result.

OK cool great.
Let's give this a whirl.

```{.haskell:hs}
ghci> Just (+3) <*> Just 9
Just 12
ghci> pure (+3) <*> Just 10
Just 13
ghci> pure (+3) <*> Just 9
Just 12
ghci> Just (++"hahah") <*> Nothing
Nothing
ghci> Nothing <*> Just "woot"
Nothing
```

We see how doing `pure (+3)` and `Just (+3)` is the same in this case.
Use `pure` if you're dealing with `Maybe` values in an applicative context (i.e. using them with `<*>`), otherwise stick to `Just`.
The first four input lines demonstrate how the function is extracted and then mapped, but in this case, they could have been achieved by just mapping unwrapped functions over functors.
The last line is interesting, because we try to extract a function from a `Nothing` and then map it over something, which of course results in a `Nothing`.

With normal functors, you can just map a function over a functor and then you can't get the result out in any general way, even if the result is a partially applied function.
Applicative functors, on the other hand, allow you to operate on several functors with a single function.
Check out this piece of code:

```{.haskell:hs}
ghci> pure (+) <*> Just 3 <*> Just 5
Just 8
ghci> pure (+) <*> Just 3 <*> Nothing
Nothing
ghci> pure (+) <*> Nothing <*> Just 5
Nothing
```

![whaale](assets/images/functors-applicative-functors-and-monoids/whale.png){.right width=214 height=177}

What's going on here?
Let's take a look, step by step.
`<*>` is left-associative, which means that `pure (+) <*> Just 3 <*> Just 5` is the same as `(pure (+) <*> Just 3) <*> Just 5`.
First, the `+` function is put in a functor, which is in this case a `Maybe` value that contains the function.
So at first, we have `pure (+)`, which is `Just (+)`.
Next, `Just (+) <*> Just 3` happens.
The result of this is `Just (3+)`.
This is because of partial application.
Only applying `3` to the `+` function results in a function that takes one parameter and adds 3 to it.
Finally, `Just (3+) <*> Just 5` is carried out, which results in a `Just 8`.

Isn't this awesome?!
Applicative functors and the applicative style of doing `pure f <*> x <*> y <*> ...` allow us to take a function that expects parameters that aren't necessarily wrapped in functors and use that function to operate on several values that are in functor contexts.
The function can take as many parameters as we want, because it's always partially applied step by step between occurrences of `<*>`.

This becomes even more handy and apparent if we consider the fact that `pure f <*> x` equals `fmap f x`.
This is one of the applicative laws.
We'll take a closer look at them later, but for now, we can sort of intuitively see that this is so.
Think about it, it makes sense.
Like we said before, `pure` puts a value in a default context.
If we just put a function in a default context and then extract and apply it to a value inside another applicative functor, we did the same as just mapping that function over that applicative functor.
Instead of writing `pure f <*> x <*> y <*> ...`, we can write `fmap f x <*> y <*> ...`.
This is why `Control.Applicative` exports a function called `<$>`, which is just `fmap` as an infix operator.
Here's how it's defined:

```{.haskell:hs}
(<$>) :: (Functor f) => (a -> b) -> f a -> f b
f <$> x = fmap f x
```

::: {.hintbox}
**Yo!**
Quick reminder: type variables are independent of parameter names or other value names.
The `f` in the function declaration here is a type variable with a class constraint saying that any type constructor that replaces `f` should be in the `Functor` typeclass.
The `f` in the function body denotes a function that we map over `x`.
The fact that we used `f` to represent both of those doesn't mean that they somehow represent the same thing.
:::

By using `<$>`, the applicative style really shines, because now if we want to apply a function `f` between three applicative functors, we can write `f <$> x <*> y <*> z`.
If the parameters weren't applicative functors but normal values, we'd write `f x y z`.

Let's take a closer look at how this works.
We have a value of `Just "johntra"` and a value of `Just "volta"` and we want to join them into one `String` inside a `Maybe` functor.
We do this:

```{.haskell:hs}
ghci> (++) <$> Just "johntra" <*> Just "volta"
Just "johntravolta"
```

Before we see how this happens, compare the above line with this:

```{.haskell:hs}
ghci> (++) "johntra" "volta"
"johntravolta"
```

Awesome!
To use a normal function on applicative functors, just sprinkle some `<$>` and `<*>` about and the function will operate on applicatives and return an applicative.
How cool is that?

Anyway, when we do `(++) <$> Just "johntra" <*> Just "volta"`, first `(++)`, which has a type of `(++) :: [a] -> [a] -> [a]` gets mapped over `Just "johntra"`, resulting in a value that's the same as `Just ("johntra"++)` and has a type of `Maybe ([Char] -> [Char])`.
Notice how the first parameter of `(++)` got eaten up and how the `a`s turned into `Char`s.
And now `Just ("johntra"++) <*> Just "volta"` happens, which takes the function out of the `Just` and maps it over `Just "volta"`, resulting in `Just "johntravolta"`.
Had any of the two values been `Nothing`, the result would have also been `Nothing`.

So far, we've only used `Maybe` in our examples and you might be thinking that applicative functors are all about `Maybe`.
There are loads of other instances of `Applicative`, so let's go and meet them!

Lists (actually the list type constructor, `[]`) are applicative functors.
What a surprise!
Here's how `[]` is an instance of `Applicative`:

```{.haskell:hs}
instance Applicative [] where
    pure x = [x]
    fs <*> xs = [f x | f <- fs, x <- xs]
```

Earlier, we said that `pure` takes a value and puts it in a default context.
Or in other words, a minimal context that still yields that value.
The minimal context for lists would be the empty list, `[]`, but the empty list represents the lack of a value, so it can't hold in itself the value that we used `pure` on.
That's why `pure` takes a value and puts it in a singleton list.
Similarly, the minimal context for the `Maybe` applicative functor would be a `Nothing`, but it represents the lack of a value instead of a value, so `pure` is implemented as `Just` in the instance implementation for `Maybe`.

```{.haskell:hs}
ghci> pure "Hey" :: [String]
["Hey"]
ghci> pure "Hey" :: Maybe String
Just "Hey"
```

What about `<*>`?
If we look at what `<*>`'s type would be if it were limited only to lists, we get `(<*>) :: [a -> b] -> [a] -> [b]`.
It's implemented with a [list comprehension](starting-out.html#im-a-list-comprehension).
`<*>` has to somehow extract the function out of its left parameter and then map it over the right parameter.
But the thing here is that the left list can have zero functions, one function, or several functions inside it.
The right list can also hold several values.
That's why we use a list comprehension to draw from both lists.
We apply every possible function from the left list to every possible value from the right list.
The resulting list has every possible combination of applying a function from the left list to a value in the right one.

```{.haskell:hs}
ghci> [(*0),(+100),(^2)] <*> [1,2,3]
[0,0,0,101,102,103,1,4,9]
```

The left list has three functions and the right list has three values, so the resulting list will have nine elements.
Every function in the left list is applied to every value in the right one.
If we have a list of functions that take two parameters, we can apply those functions between two lists.

```{.haskell:hs}
ghci> [(+),(*)] <*> [1,2] <*> [3,4]
[4,5,5,6,3,4,6,8]
```

Because `<*>` is left-associative, `[(+),(*)] <*> [1,2]` happens first, resulting in a list that's the same as `[(1+),(2+),(1*),(2*)]`, because every function on the left gets applied to every value on the right.
Then, `[(1+),(2+),(1*),(2*)] <*> [3,4]` happens, which produces the final result.

Using the applicative style with lists is fun!
Watch:

```{.haskell:hs}
ghci> (++) <$> ["ha","heh","hmm"] <*> ["?","!","."]
["ha?","ha!","ha.","heh?","heh!","heh.","hmm?","hmm!","hmm."]
```

Again, see how we used a normal function that takes two strings between two applicative functors of strings just by inserting the appropriate applicative operators.

You can view lists as non-deterministic computations.
A value like `100` or `"what"` can be viewed as a deterministic computation that has only one result, whereas a list like `[1,2,3]` can be viewed as a computation that can't decide on which result it wants to have, so it presents us with all of the possible results.
So when you do something like `(+) <$> [1,2,3] <*> [4,5,6]`, you can think of it as adding together two non-deterministic computations with `+`, only to produce another non-deterministic computation that's even less sure about its result.

Using the applicative style on lists is often a good replacement for list comprehensions.
In the second chapter, we wanted to see all the possible products of `[2,5,10]` and `[8,10,11]`, so we did this:

```{.haskell:hs}
ghci> [ x*y | x <- [2,5,10], y <- [8,10,11]]
[16,20,22,40,50,55,80,100,110]
```

We're just drawing from two lists and applying a function between every combination of elements.
This can be done in the applicative style as well:

```{.haskell:hs}
ghci> (*) <$> [2,5,10] <*> [8,10,11]
[16,20,22,40,50,55,80,100,110]
```

This seems clearer to me, because it's easier to see that we're just calling `*` between two non-deterministic computations.
If we wanted all possible products of those two lists that are more than 50, we'd just do:

```{.haskell:hs}
ghci> filter (>50) $ (*) <$> [2,5,10] <*> [8,10,11]
[55,80,100,110]
```

It's easy to see how `pure f <*> xs` equals `fmap f xs` with lists.
`pure f` is just `[f]` and `[f] <*> xs` will apply every function in the left list to every value in the right one, but there's just one function in the left list, so it's like mapping.

Another instance of `Applicative` that we've already encountered is `IO`.
This is how the instance is implemented:

```{.haskell:hs}
instance Applicative IO where
    pure = return
    a <*> b = do
        f <- a
        x <- b
        return (f x)
```

![ahahahah!](assets/images/functors-applicative-functors-and-monoids/knight.png){.left width=195 height=458}

Since `pure` is all about putting a value in a minimal context that still holds it as its result, it makes sense that `pure` is just `return`, because `return` does exactly that; it makes an I/O action that doesn't do anything, it just yields some value as its result, but it doesn't really do any I/O operations like printing to the terminal or reading from a file.

If `<*>` were specialized for `IO` it would have a type of `(<*>) :: IO (a -> b) -> IO a -> IO b`.
It would take an I/O action that yields a function as its result and another I/O action and create a new I/O action from those two that, when performed, first performs the first one to get the function and then performs the second one to get the value and then it would yield that function applied to the value as its result.
We used `do` syntax to implement it here.
Remember, `do` syntax is about taking several I/O actions and gluing them into one, which is exactly what we do here.

With `Maybe` and `[]`, we could think of `<*>` as simply extracting a function from its left parameter and then sort of applying it over the right one.
With `IO`, extracting is still in the game, but now we also have a notion of *sequencing*, because we're taking two I/O actions and we're sequencing, or gluing, them into one.
We have to extract the function from the first I/O action, but to extract a result from an I/O action, it has to be performed.

Consider this:

```{.haskell:hs}
myAction :: IO String
myAction = do
    a <- getLine
    b <- getLine
    return $ a ++ b
```

This is an I/O action that will prompt the user for two lines and yield as its result those two lines concatenated.
We achieved it by gluing together two `getLine` I/O actions and a `return`, because we wanted our new glued I/O action to hold the result of `a ++ b`.
Another way of writing this would be to use the applicative style.

```{.haskell:hs}
myAction :: IO String
myAction = (++) <$> getLine <*> getLine
```

What we were doing before was making an I/O action that applied a function between the results of two other I/O actions, and this is the same thing.
Remember, `getLine` is an I/O action with the type `getLine :: IO String`.
When we use `<*>` between two applicative functors, the result is an applicative functor, so this all makes sense.

If we regress to the box analogy, we can imagine `getLine` as a box that will go out into the real world and fetch us a string.
Doing `(++) <$> getLine <*> getLine` makes a new, bigger box that sends those two boxes out to fetch lines from the terminal and then presents the concatenation of those two lines as its result.

The type of the expression `(++) <$> getLine <*> getLine` is `IO String`, which means that this expression is a completely normal I/O action like any other, which also holds a result value inside it, just like other I/O actions.
That's why we can do stuff like:

```{.haskell:hs}
main = do
    a <- (++) <$> getLine <*> getLine
    putStrLn $ "The two lines concatenated turn out to be: " ++ a
```

If you ever find yourself binding some I/O actions to names and then calling some function on them and presenting that as the result by using `return`, consider using the applicative style because it's arguably a bit more concise and terse.

Another instance of `Applicative` is `(->) r`, so functions.
They are rarely used with the applicative style outside of code golf, but they're still interesting as applicatives, so let's take a look at how the function instance is implemented.

::: {.hintbox}
If you're confused about what `(->) r` means, check out the previous section where we explain how `(->) r` is a functor.
:::

```{.haskell:hs}
instance Applicative ((->) r) where
    pure x = (\_ -> x)
    f <*> g = \x -> f x (g x)
```

When we wrap a value into an applicative functor with `pure`, the result it yields always has to be that value.
A minimal default context that still yields that value as a result.
That's why in the function instance implementation, `pure` takes a value and creates a function that ignores its parameter and always returns that value.
If we look at the type for `pure`, but specialized for the `(->) r` instance, it's `pure :: a -> (r -> a)`.

```{.haskell:hs}
ghci> (pure 3) "blah"
3
```

Because of currying, function application is left-associative, so we can omit the parentheses.

```{.haskell:hs}
ghci> pure 3 "blah"
3
```

The instance implementation for `<*>` is a bit cryptic, so it's best if we just take a look at how to use functions as applicative functors in the applicative style.

```{.haskell:hs}
ghci> :t (+) <$> (+3) <*> (*100)
(+) <$> (+3) <*> (*100) :: (Num a) => a -> a
ghci> (+) <$> (+3) <*> (*100) $ 5
508
```

Calling `<*>` with two applicative functors results in an applicative functor, so if we use it on two functions, we get back a function.
So what goes on here?
When we do `(+) <$> (+3) <*> (*100)`, we're making a function that will use `+` on the results of `(+3)` and `(*100)` and return that.
To demonstrate on a real example, when we did `(+) <$> (+3) <*> (*100) $ 5`, the `5` first got applied to `(+3)` and `(*100)`, resulting in `8` and `500`.
Then, `+` gets called with `8` and `500`, resulting in `508`.

```{.haskell:hs}
ghci> (\x y z -> [x,y,z]) <$> (+3) <*> (*2) <*> (/2) $ 5
[8.0,10.0,2.5]
```

![SLAP](assets/images/functors-applicative-functors-and-monoids/jazzb.png){.right width=400px height=230px}

Same here.
We create a function that will call the function `\x y z -> [x,y,z]` with the eventual results from `(+3)`, `(*2)` and `(/2)`.
The `5` gets fed to each of the three functions and then `\x y z -> [x, y, z]` gets called with those results.

You can think of functions as boxes that contain their eventual results, so doing `k <$> f <*> g` creates a function that will call `k` with the eventual results from `f` and `g`.
When we do something like `(+) <$> Just 3 <*> Just 5`, we're using `+` on values that might or might not be there, which also results in a value that might or might not be there.
When we do `(+) <$> (+10) <*> (+5)`, we're using `+` on the future return values of `(+10)` and `(+5)` and the result is also something that will produce a value only when called with a parameter.

We don't often use functions as applicatives, but this is still really interesting.
It's not very important that you get how the `(->) r` instance for `Applicative` works, so don't despair if you're not getting this right now.
Try playing with the applicative style and functions to build up an intuition for functions as applicatives.

An instance of `Applicative` that we haven't encountered yet is `ZipList`, and it lives in `Control.Applicative`.

It turns out there are actually more ways for lists to be applicative functors.
One way is the one we already covered, which says that calling `<*>` with a list of functions and a list of values results in a list which has all the possible combinations of applying functions from the left list to the values in the right list.
If we do `[(+3),(*2)] <*> [1,2]`, `(+3)` will be applied to both `1` and `2` and `(*2)` will also be applied to both `1` and `2`, resulting in a list that has four elements, namely `[4,5,2,4]`.

However, `[(+3),(*2)] <*> [1,2]` could also work in such a way that the first function in the left list gets applied to the first value in the right one, the second function gets applied to the second value, and so on.
That would result in a list with two values, namely `[4,4]`.
You could look at it as `[1 + 3, 2 * 2]`.

Because one type can't have two instances for the same typeclass, the `ZipList a` type was introduced, which has one constructor `ZipList` that has just one field, and that field is a list.
Here's the instance:

```{.haskell:hs}
instance Applicative ZipList where
        pure x = ZipList (repeat x)
        ZipList fs <*> ZipList xs = ZipList (zipWith (\f x -> f x) fs xs)
```

`<*>` does just what we said.
It applies the first function to the first value, the second function to the second value, etc.
This is done with `zipWith (\f x -> f x) fs xs`.
Because of how `zipWith` works, the resulting list will be as long as the shorter of the two lists.

`pure` is also interesting here.
It takes a value and puts it in a list that just has that value repeating indefinitely.
`pure "haha"` results in `ZipList (["haha","haha","haha"...`.
This might be a bit confusing since we said that `pure` should put a value in a minimal context that still yields that value.
And you might be thinking that an infinite list of something is hardly minimal.
But it makes sense with zip lists, because it has to produce the value on every position.
This also satisfies the law that `pure f <*> xs` should equal `fmap f xs`.
If `pure 3` just returned `ZipList [3]`, `pure (*2) <*> ZipList [1,5,10]` would result in `ZipList [2]`, because the resulting list of two zipped lists has the length of the shorter of the two.
If we zip a finite list with an infinite list, the length of the resulting list will always be equal to the length of the finite list.

So how do zip lists work in an applicative style?
Let's see.
Oh, the `ZipList a` type doesn't have a `Show` instance, so we have to use the `getZipList`{.label .function} function to extract a raw list out of a zip list.

```{.haskell:hs}
ghci> getZipList $ (+) <$> ZipList [1,2,3] <*> ZipList [100,100,100]
[101,102,103]
ghci> getZipList $ (+) <$> ZipList [1,2,3] <*> ZipList [100,100..]
[101,102,103]
ghci> getZipList $ max <$> ZipList [1,2,3,4,5,3] <*> ZipList [5,3,1,2]
[5,3,3,4]
ghci> getZipList $ (,,) <$> ZipList "dog" <*> ZipList "cat" <*> ZipList "rat"
[('d','c','r'),('o','a','a'),('g','t','t')]
```

::: {.hintbox}
The `(,,)` function is the same as `\x y z -> (x,y,z)`.
Also, the `(,)` function is the same as `\x y -> (x,y)`.
:::

Aside from `zipWith`, the standard library has functions such as `zipWith3`, `zipWith4`, all the way up to 7.
`zipWith` takes a function that takes two parameters and zips two lists with it.
`zipWith3` takes a function that takes three parameters and zips three lists with it, and so on.
By using zip lists with an applicative style, we don't have to have a separate zip function for each number of lists that we want to zip together.
We just use the applicative style to zip together an arbitrary amount of lists with a function, and that's pretty cool.

`Control.Applicative` defines a function that's called `liftA2`{.label .function}, which has a type of `liftA2 :: (Applicative f) => (a -> b -> c) -> f a -> f b -> f c` .
It's defined like this:

```{.haskell:hs}
liftA2 :: (Applicative f) => (a -> b -> c) -> f a -> f b -> f c
liftA2 f a b = f <$> a <*> b
```

Nothing special, it just applies a function between two applicatives, hiding the applicative style that we've become familiar with.
The reason we're looking at it is because it clearly showcases why applicative functors are more powerful than just ordinary functors.
With ordinary functors, we can just map functions over one functor.
But with applicative functors, we can apply a function between several functors.
It's also interesting to look at this function's type as `(a -> b -> c) -> (f a -> f b -> f c)`.
When we look at it like this, we can say that `liftA2` takes a normal binary function and promotes it to a function that operates on two functors.

Here's an interesting concept: we can take two applicative functors and combine them into one applicative functor that has inside it the results of those two applicative functors in a list.
For instance, we have `Just 3` and `Just 4`.
Let's assume that the second one has a singleton list inside it, because that's really easy to achieve:

```{.haskell:hs}
ghci> fmap (\x -> [x]) (Just 4)
Just [4]
```

OK, so let's say we have `Just 3` and `Just [4]`.
How do we get `Just [3,4]`?
Easy.

```{.haskell:hs}
ghci> liftA2 (:) (Just 3) (Just [4])
Just [3,4]
ghci> (:) <$> Just 3 <*> Just [4]
Just [3,4]
```

Remember, `:` is a function that takes an element and a list and returns a new list with that element at the beginning.
Now that we have `Just [3,4]`, could we combine that with `Just 2` to produce `Just [2,3,4]`?
Of course we could.
It seems that we can combine any amount of applicatives into one applicative that has a list of the results of those applicatives inside it.
Let's try implementing a function that takes a list of applicatives and returns an applicative that has a list as its result value.
We'll call it `sequenceA`.

```{.haskell:hs}
sequenceA :: (Applicative f) => [f a] -> f [a]
sequenceA [] = pure []
sequenceA (x:xs) = (:) <$> x <*> sequenceA xs
```

Ah, recursion!
First, we look at the type.
It will transform a list of applicatives into an applicative with a list.
From that, we can lay some groundwork for an edge condition.
If we want to turn an empty list into an applicative with a list of results, well, we just put an empty list in a default context.
Now comes the recursion.
If we have a list with a head and a tail (remember, `x` is an applicative and `xs` is a list of them), we call `sequenceA` on the tail, which results in an applicative with a list.
Then, we just prepend the value inside the applicative `x` into that applicative with a list, and that's it!

So if we do `sequenceA [Just 1, Just 2]`, that's `(:) <$> Just 1 <*> sequenceA [Just 2]`.
That equals `(:) <$> Just 1 <*> ((:) <$> Just 2 <*> sequenceA [])`.
Ah!
We know that `sequenceA []` ends up as being `Just []`, so this expression is now `(:) <$> Just 1 <*> ((:) <$> Just 2 <*> Just [])`, which is `(:) <$> Just 1 <*> Just [2]`, which is `Just [1,2]`!

Another way to implement `sequenceA` is with a fold.
Remember, pretty much any function where we go over a list element by element and accumulate a result along the way can be implemented with a fold.

```{.haskell:hs}
sequenceA :: (Applicative f) => [f a] -> f [a]
sequenceA = foldr (liftA2 (:)) (pure [])
```

We approach the list from the right and start off with an accumulator value of `pure []`.
We do `liftA2 (:)` between the accumulator and the last element of the list, which results in an applicative that has a singleton in it.
Then we do `liftA2 (:)` with the now last element and the current accumulator and so on, until we're left with just the accumulator, which holds a list of the results of all the applicatives.

Let's give our function a whirl on some applicatives.

```{.haskell:hs}
ghci> sequenceA [Just 3, Just 2, Just 1]
Just [3,2,1]
ghci> sequenceA [Just 3, Nothing, Just 1]
Nothing
ghci> sequenceA [(+3),(+2),(+1)] 3
[6,5,4]
ghci> sequenceA [[1,2,3],[4,5,6]]
[[1,4],[1,5],[1,6],[2,4],[2,5],[2,6],[3,4],[3,5],[3,6]]
ghci> sequenceA [[1,2,3],[4,5,6],[3,4,4],[]]
[]
```

Ah!
Pretty cool.
When used on `Maybe` values, `sequenceA` creates a `Maybe` value with all the results inside it as a list.
If one of the values was `Nothing`, then the result is also a `Nothing`.
This is cool when you have a list of `Maybe` values and you're interested in the values only if none of them is a `Nothing`.

When used with functions, `sequenceA` takes a list of functions and returns a function that returns a list.
In our example, we made a function that took a number as a parameter and applied it to each function in the list and then returned a list of results.
`sequenceA [(+3),(+2),(+1)] 3` will call `(+3)` with `3`, `(+2)` with `3` and `(+1)` with `3` and present all those results as a list.

Doing `(+) <$> (+3) <*> (*2)` will create a function that takes a parameter, feeds it to both `(+3)` and `(*2)` and then calls `+` with those two results.
In the same vein, it makes sense that `sequenceA [(+3),(*2)]` makes a function that takes a parameter and feeds it to all of the functions in the list.
Instead of calling `+` with the results of the functions, a combination of `:` and `pure []` is used to gather those results in a list, which is the result of that function.

Using `sequenceA` is cool when we have a list of functions and we want to feed the same input to all of them and then view the list of results.
For instance, we have a number and we're wondering whether it satisfies all of the predicates in a list.
One way to do that would be like so:

```{.haskell:hs}
ghci> map (\f -> f 7) [(>4),(<10),odd]
[True,True,True]
ghci> and $ map (\f -> f 7) [(>4),(<10),odd]
True
```

Remember, `and` takes a list of booleans and returns `True` if they're all `True`.
Another way to achieve the same thing would be with `sequenceA`:

```{.haskell:hs}
ghci> sequenceA [(>4),(<10),odd] 7
[True,True,True]
ghci> and $ sequenceA [(>4),(<10),odd] 7
True
```

`sequenceA [(>4),(<10),odd]` creates a function that will take a number and feed it to all of the predicates in `[(>4),(<10),odd]` and return a list of booleans.
It turns a list with the type `(Num a) => [a -> Bool]` into a function with the type `(Num a) => a -> [Bool]`.
Pretty neat, huh?

Because lists are homogeneous, all the functions in the list have to be functions of the same type, of course.
You can't have a list like `[ord, (+3)]`, because `ord` takes a character and returns a number, whereas `(+3)` takes a number and returns a number.

When used with `[]`, `sequenceA` takes a list of lists and returns a list of lists.
Hmm, interesting.
It actually creates lists that have all possible combinations of their elements.
For illustration, here's the above done with `sequenceA` and then done with a list comprehension:

```{.haskell:hs}
ghci> sequenceA [[1,2,3],[4,5,6]]
[[1,4],[1,5],[1,6],[2,4],[2,5],[2,6],[3,4],[3,5],[3,6]]
ghci> [[x,y] | x <- [1,2,3], y <- [4,5,6]]
[[1,4],[1,5],[1,6],[2,4],[2,5],[2,6],[3,4],[3,5],[3,6]]
ghci> sequenceA [[1,2],[3,4]]
[[1,3],[1,4],[2,3],[2,4]]
ghci> [[x,y] | x <- [1,2], y <- [3,4]]
[[1,3],[1,4],[2,3],[2,4]]
ghci> sequenceA [[1,2],[3,4],[5,6]]
[[1,3,5],[1,3,6],[1,4,5],[1,4,6],[2,3,5],[2,3,6],[2,4,5],[2,4,6]]
ghci> [[x,y,z] | x <- [1,2], y <- [3,4], z <- [5,6]]
[[1,3,5],[1,3,6],[1,4,5],[1,4,6],[2,3,5],[2,3,6],[2,4,5],[2,4,6]]
```

This might be a bit hard to grasp, but if you play with it for a while, you'll see how it works.
Let's say that we're doing `sequenceA [[1,2],[3,4]]`.
To see how this happens, let's use the `sequenceA (x:xs) = (:) <$> x <*> sequenceA xs` definition of `sequenceA` and the edge condition `sequenceA [] = pure []`.
You don't have to follow this evaluation, but it might help you if have trouble imagining how `sequenceA` works on lists of lists, because it can be a bit mind-bending.

* We start off with `sequenceA [[1,2],[3,4]]`
* That evaluates to `(:) <$> [1,2] <*> sequenceA [[3,4]]`
* Evaluating the inner `sequenceA` further, we get `(:) <$> [1,2] <*> ((:) <$> [3,4] <*> sequenceA [])`
* We've reached the edge condition, so this is now `(:) <$> [1,2] <*> ((:) <$> [3,4] <*> [[]])`
* Now, we evaluate the `(:) <$> [3,4] <*> [[]]` part, which will use `:` with every possible value in the left list (possible values are `3` and `4`) with every possible value on the right list (only possible value is `[]`), which results in `[3:[], 4:[]]`, which is `[[3],[4]]`.
  So now we have `(:) <$> [1,2] <*> [[3],[4]]`
* Now, `:` is used with every possible value from the left list (`1` and `2`) with every possible value in the right list (`[3]` and `[4]`), which results in `[1:[3], 1:[4], 2:[3], 2:[4]]`, which is `[[1,3],[1,4],[2,3],[2,4]`

Doing `(+) <$> [1,2] <*> [4,5,6]`results in a non-deterministic computation `x + y` where `x` takes on every value from `[1,2]` and `y` takes on every value from `[4,5,6]`.
We represent that as a list which holds all of the possible results.
Similarly, when we do `sequence [[1,2],[3,4],[5,6],[7,8]]`, the result is a non-deterministic computation `[x,y,z,w]`, where `x` takes on every value from `[1,2]`, `y` takes on every value from `[3,4]` and so on.
To represent the result of that non-deterministic computation, we use a list, where each element in the list is one possible list.
That's why the result is a list of lists.

When used with I/O actions, `sequenceA` is the same thing as `sequence`!
It takes a list of I/O actions and returns an I/O action that will perform each of those actions and have as its result a list of the results of those I/O actions.
That's because to turn an `[IO a]` value into an `IO [a]` value, to make an I/O action that yields a list of results when performed, all those I/O actions have to be sequenced so that they're then performed one after the other when evaluation is forced.
You can't get the result of an I/O action without performing it.

```{.haskell:hs}
ghci> sequenceA [getLine, getLine, getLine]
heyh
ho
woo
["heyh","ho","woo"]
```

Like normal functors, applicative functors come with a few laws.
The most important one is the one that we already mentioned, namely that `pure f <*> x = fmap f x`{.label .law} holds.
As an exercise, you can prove this law for some of the applicative functors that we've met in this chapter.The other functor laws are:

* `pure id <*> v = v`{.label .law}
* `pure (.) <*> u <*> v <*> w = u <*> (v <*> w)`{.label .law}
* `pure f <*> pure x = pure (f x)`{.label .law}
* `u <*> pure y = pure ($ y) <*> u`{.label .law}

We won't go over them in detail right now because that would take up a lot of pages and it would probably be kind of boring, but if you're up to the task, you can take a closer look at them and see if they hold for some of the instances.

In conclusion, applicative functors aren't just interesting, they're also useful, because they allow us to combine different computations, such as I/O computations, non-deterministic computations, computations that might have failed, etc. by using the applicative style.
Just by using `<$>` and `<*>` we can use normal functions to uniformly operate on any number of applicative functors and take advantage of the semantics of each one.

## The newtype keyword {#the-newtype-keyword}

![why so serious?](assets/images/functors-applicative-functors-and-monoids/maoi.png){.left width=107 height=202}

So far, we've learned how to make our own algebraic data types by using the `data` keyword.
We've also learned how to give existing types synonyms with the `type` keyword.
In this section, we'll be taking a look at how to make new types out of existing data types by using the `newtype` keyword and why we'd want to do that in the first place.

In the previous section, we saw that there are actually more ways for the list type to be an applicative functor.
One way is to have `<*>` take every function out of the list that is its left parameter and apply it to every value in the list that is on the right, resulting in every possible combination of applying a function from the left list to a value in the right list.

```{.haskell:hs}
ghci> [(+1),(*100),(*5)] <*> [1,2,3]
[2,3,4,100,200,300,5,10,15]
```

The second way is to take the first function on the left side of `<*>` and apply it to the first value on the right, then take the second function from the list on the left side and apply it to the second value on the right, and so on.
Ultimately, it's kind of like zipping the two lists together.
But lists are already an instance of `Applicative`, so how did we also make lists an instance of `Applicative` in this second way?
If you remember, we said that the `ZipList a` type was introduced for this reason, which has one value constructor, `ZipList`, that has just one field.
We put the list that we're wrapping in that field.
Then, `ZipList` was made an instance of `Applicative`, so that when we want to use lists as applicatives in the zipping manner, we just wrap them with the `ZipList` constructor and then once we're done, unwrap them with `getZipList`:

```{.haskell:hs}
ghci> getZipList $ ZipList [(+1),(*100),(*5)] <*> ZipList [1,2,3]
[2,200,15]
```

So, what does this have to do with this `newtype` keyword?
Well, think about how we might write the data declaration for our `ZipList a` type.
One way would be to do it like so:

```{.haskell:hs}
data ZipList a = ZipList [a]
```

A type that has just one value constructor and that value constructor has just one field that is a list of things.
We might also want to use record syntax so that we automatically get a function that extracts a list from a `ZipList`:

```{.haskell:hs}
data ZipList a = ZipList { getZipList :: [a] }
```

This looks fine and would actually work pretty well.
We had two ways of making an existing type an instance of a type class, so we used the `data` keyword to just wrap that type into another type and made the other type an instance in the second way.

The `newtype` keyword in Haskell is made exactly for these cases when we want to just take one type and wrap it in something to present it as another type.
In the actual libraries, `ZipList a` is defined like this:

```{.haskell:hs}
newtype ZipList a = ZipList { getZipList :: [a] }
```

Instead of the `data` keyword, the `newtype` keyword is used.
Now why is that?
Well for one, `newtype` is faster.
If you use the `data` keyword to wrap a type, there's some overhead to all that wrapping and unwrapping when your program is running.
But if you use `newtype`, Haskell knows that you're just using it to wrap an existing type into a new type (hence the name), because you want it to be the same internally but have a different type.
With that in mind, Haskell can get rid of the wrapping and unwrapping once it resolves which value is of what type.

So why not just use `newtype` all the time instead of `data` then?
Well, when you make a new type from an existing type by using the `newtype` keyword, you can only have one value constructor and that value constructor can only have one field.
But with `data`, you can make data types that have several value constructors and each constructor can have zero or more fields:

```{.haskell:hs}
data Profession = Fighter | Archer | Accountant

data Race = Human | Elf | Orc | Goblin

data PlayerCharacter = PlayerCharacter Race Profession
```

When using `newtype`, you're restricted to just one constructor with one field.

We can also use the `deriving` keyword with `newtype` just like we would with `data`.
We can derive instances for `Eq`, `Ord`, `Enum`, `Bounded`, `Show` and `Read`.
If we derive the instance for a type class, the type that we're wrapping has to be in that type class to begin with.
It makes sense, because `newtype` just wraps an existing type.
So now if we do the following, we can print and equate values of our new type:

```{.haskell:hs}
newtype CharList = CharList { getCharList :: [Char] } deriving (Eq, Show)
```

Let's give that a go:

```{.haskell:hs}
ghci> CharList "this will be shown!"
CharList {getCharList = "this will be shown!"}
ghci> CharList "benny" == CharList "benny"
True
ghci> CharList "benny" == CharList "oysters"
False
```

In this particular `newtype`, the value constructor has the following type:

```{.haskell:hs}
CharList :: [Char] -> CharList
```

It takes a `[Char]` value, such as `"my sharona"` and returns a `CharList` value.
From the above examples where we used the `CharList` value constructor, we see that really is the case.
Conversely, the `getCharList` function, which was generated for us because we used record syntax in our `newtype`, has this type:

```{.haskell:hs}
getCharList :: CharList -> [Char]
```

It takes a `CharList` value and converts it to a `[Char]` value.
You can think of this as wrapping and unwrapping, but you can also think of it as converting values from one type to the other.

### Using newtype to make type class instances 

Many times, we want to make our types instances of certain type classes, but the type parameters just don't match up for what we want to do.
It's easy to make `Maybe` an instance of `Functor`, because the `Functor` type class is defined like this:

```{.haskell:hs}
class Functor f where
    fmap :: (a -> b) -> f a -> f b
```

So we just start out with:

```{.haskell:hs}
instance Functor Maybe where
```

And then implement `fmap`.
All the type parameters add up because the `Maybe` takes the place of `f` in the definition of the `Functor` type class and so if we look at `fmap` like it only worked on `Maybe`, it ends up behaving like:

```{.haskell:hs}
fmap :: (a -> b) -> Maybe a -> Maybe b
```

![wow, very evil](assets/images/functors-applicative-functors-and-monoids/krakatoa.png){.right width=322px height=280px}

Isn't that just peachy?
Now what if we wanted to make the tuple an instance of `Functor` in such a way that when we `fmap` a function over a tuple, it gets applied to the first component of the tuple?
That way, doing `fmap (+3) (1,1)` would result in `(4,1)`.
It turns out that writing the instance for that is kind of hard.
With `Maybe`, we just say `instance Functor Maybe where` because only type constructors that take exactly one parameter can be made an instance of `Functor`.
But it seems like there's no way to do something like that with `(a,b)` so that the type parameter `a` ends up being the one that changes when we use `fmap`.
To get around this, we can `newtype` our tuple in such a way that the second type parameter represents the type of the first component in the tuple:

```{.haskell:hs}
newtype Pair b a = Pair { getPair :: (a,b) }
```

And now, we can make it an instance of `Functor` so that the function is mapped over the first component:

```{.haskell:hs}
instance Functor (Pair c) where
    fmap f (Pair (x,y)) = Pair (f x, y)
```

As you can see, we can pattern match on types defined with `newtype`.
We pattern match to get the underlying tuple, then we apply the function `f` to the first component in the tuple and then we use the `Pair` value constructor to convert the tuple back to our `Pair b a`.
If we imagine what the type `fmap` would be if it only worked on our new pairs, it would be:

```{.haskell:hs}
fmap :: (a -> b) -> Pair c a -> Pair c b
```

Again, we said `instance Functor (Pair c) where` and so `Pair c` took the place of the `f` in the type class definition for `Functor`:

```{.haskell:hs}
class Functor f where
    fmap :: (a -> b) -> f a -> f b
```

So now, if we convert a tuple into a `Pair b a`, we can use `fmap` over it and the function will be mapped over the first component:

```{.haskell:hs}
ghci> getPair $ fmap (*100) (Pair (2,3))
(200,3)
ghci> getPair $ fmap reverse (Pair ("london calling", 3))
("gnillac nodnol",3)
```

### On newtype laziness 

We mentioned that `newtype` is usually faster than `data`.
The only thing that can be done with `newtype` is turning an existing type into a new type, so internally, Haskell can represent the values of types defined with `newtype` just like the original ones, only it has to keep in mind that their types are now distinct.
This fact means that not only is `newtype` faster, it's also lazier.
Let's take a look at what this means.

Like we've said before, Haskell is lazy by default, which means that only when we try to actually print the results of our functions will any computation take place.
Furthermore, only those computations that are necessary for our function to tell us the result will get carried out.
The `undefined` value in Haskell represents an erroneous computation.
If we try to evaluate it (that is, force Haskell to actually compute it) by printing it to the terminal, Haskell will throw a hissy fit (technically referred to as an exception):

```{.haskell:hs}
ghci> undefined
*** Exception: Prelude.undefined
```

However, if we make a list that has some `undefined` values in it but request only the head of the list, which is not `undefined`, everything will go smoothly because Haskell doesn't really need to evaluate any other elements in a list if we only want to see what the first element is:

```{.haskell:hs}
ghci> head [3,4,5,undefined,2,undefined]
3
```

Now consider the following type:

```{.haskell:hs}
data CoolBool = CoolBool { getCoolBool :: Bool }
```

It's your run-of-the-mill algebraic data type that was defined with the `data` keyword.
It has one value constructor, which has one field whose type is `Bool`.
Let's make a function that pattern matches on a `CoolBool` and returns the value `"hello"` regardless of whether the `Bool` inside the `CoolBool` was `True` or `False`:

```{.haskell:hs}
helloMe :: CoolBool -> String
helloMe (CoolBool _) = "hello"
```

Instead of applying this function to a normal `CoolBool`, let's throw it a curveball and apply it to `undefined`!

```{.haskell:hs}
ghci> helloMe undefined
"*** Exception: Prelude.undefined
```

Yikes!
An exception!
Now why did this exception happen?
Types defined with the `data` keyword can have multiple value constructors (even though `CoolBool` only has one).
So in order to see if the value given to our function conforms to the `(CoolBool _)` pattern, Haskell has to evaluate the value just enough to see which value constructor was used when we made the value.
And when we try to evaluate an `undefined` value, even a little, an exception is thrown.

Instead of using the `data` keyword for `CoolBool`, let's try using `newtype`:

```{.haskell:hs}
newtype CoolBool = CoolBool { getCoolBool :: Bool }
```

We don't have to change our `helloMe` function, because the pattern matching syntax is the same if you use `newtype` or `data` to define your type.
Let's do the same thing here and apply `helloMe` to an `undefined` value:

```{.haskell:hs}
ghci> helloMe undefined
"hello"
```

![top of the mornin to ya!!!](assets/images/functors-applicative-functors-and-monoids/shamrock.png){.right width=184 height=230}

It worked!
Hmmm, why is that?
Well, like we've said, when we use `newtype`, Haskell can internally represent the values of the new type in the same way as the original values.
It doesn't have to add another box around them, it just has to be aware of the values being of different types.
And because Haskell knows that types made with the `newtype` keyword can only have one constructor, it doesn't have to evaluate the value passed to the function to make sure that it conforms to the `(CoolBool _)` pattern because `newtype` types can only have one possible value constructor and one field!

This difference in behavior may seem trivial, but it's actually pretty important because it helps us realize that even though types defined with `data` and `newtype` behave similarly from the programmer's point of view because they both have value constructors and fields, they are actually two different mechanisms.
Whereas `data` can be used to make your own types from scratch, `newtype` is for making a completely new type out of an existing type.
Pattern matching on `newtype` values isn't like taking something out of a box (like it is with `data`), it's more about making a direct conversion from one type to another.

### `type` vs. `newtype` vs. `data` 

At this point, you may be a bit confused about what exactly the difference between `type`, `data` and `newtype` is, so let's refresh our memory a bit.

The `type` keyword is for making type synonyms.
What that means is that we just give another name to an already existing type so that the type is easier to refer to.
Say we did the following:

```{.haskell:hs}
type IntList = [Int]
```

All this does is to allow us to refer to the `[Int]` type as `IntList`.
They can be used interchangeably.
We don't get an `IntList` value constructor or anything like that.
Because `[Int]` and `IntList` are only two ways to refer to the same type, it doesn't matter which name we use in our type annotations:

```{.haskell:hs}
ghci> ([1,2,3] :: IntList) ++ ([1,2,3] :: [Int])
[1,2,3,1,2,3]
```

We use type synonyms when we want to make our type signatures more descriptive by giving types names that tell us something about their purpose in the context of the functions where they're being used.
For instance, when we used an association list of type `[(String,String)]` to represent a phone book, we gave it the type synonym of `PhoneBook` so that the type signatures of our functions were easier to read.

The `newtype` keyword is for taking existing types and wrapping them in new types, mostly so that it's easier to make them instances of certain type classes.
When we use `newtype` to wrap an existing type, the type that we get is separate from the original type.
If we make the following `newtype`:

```{.haskell:hs}
newtype CharList = CharList { getCharList :: [Char] }
```

We can't use `++` to put together a `CharList` and a list of type `[Char]`.
We can't even use `++` to put together two `CharList`s, because `++` works only on lists and the `CharList` type isn't a list, even though it could be said that it contains one.
We can, however, convert two `CharList`s to lists, `++` them and then convert that back to a `CharList`.

When we use record syntax in our `newtype` declarations, we get functions for converting between the new type and the original type: namely the value constructor of our `newtype` and the function for extracting the value in its field.
The new type also isn't automatically made an instance of the type classes that the original type belongs to, so we have to derive or manually write them.

In practice, you can think of `newtype` declarations as `data` declarations that can only have one constructor and one field.
If you catch yourself writing such a `data` declaration, consider using `newtype`.

The `data` keyword is for making your own data types and with them, you can go hog wild.
They can have as many constructors and fields as you wish and can be used to implement any algebraic data type by yourself.
Everything from lists and `Maybe`-like types to trees.

If you just want your type signatures to look cleaner and be more descriptive, you probably want type synonyms.
If you want to take an existing type and wrap it in a new type in order to make it an instance of a type class, chances are you're looking for a `newtype`.
And if you want to make something completely new, odds are good that you're looking for the `data` keyword.

## Monoids {#monoids}

![wow this is pretty much the gayest pirate ship
ever](assets/images/functors-applicative-functors-and-monoids/pirateship.png){.right width=460 height=417}

Type classes in Haskell are used to present an interface for types that have some behavior in common.
We started out with simple type classes like `Eq`, which is for types whose values can be equated, and `Ord`, which is for things that can be put in an order and then moved on to more interesting ones, like `Functor` and `Applicative`.

When we make a type, we think about which behaviors it supports, i.e. what it can act like and then based on that we decide which type classes to make it an instance of.
If it makes sense for values of our type to be equated, we make it an instance of the `Eq` type class.
If we see that our type is some kind of functor, we make it an instance of `Functor`, and so on.

Now consider the following: `*` is a function that takes two numbers and multiplies them.
If we multiply some number with a `1`, the result is always equal to that number.
It doesn't matter if we do `1 * x` or `x * 1`, the result is always `x`.
Similarly, `++` is also a function which takes two things and returns a third.
Only instead of multiplying numbers, it takes two lists and concatenates them.
And much like `*`, it also has a certain value which doesn't change the other one when used with `++`.
That value is the empty list: `[]`.

```{.haskell:hs}
ghci> 4 * 1
4
ghci> 1 * 9
9
ghci> [1,2,3] ++ []
[1,2,3]
ghci> [] ++ [0.5, 2.5]
[0.5,2.5]
```

It seems that both `*` together with `1` and `++` along with `[]` share some common properties:

* The function takes two parameters.
* The parameters and the returned value have the same type.
* There exists such a value that doesn't change other values when used with the binary function.

There's another thing that these two operations have in common that may not be as obvious as our previous observations: when we have three or more values and we want to use the binary function to reduce them to a single result, the order in which we apply the binary function to the values doesn't matter.
It doesn't matter if we do `(3 * 4) * 5` or `3 * (4 * 5)`.
Either way, the result is `60`.
The same goes for `++`:

```{.haskell:hs}
ghci> (3 * 2) * (8 * 5)
240
ghci> 3 * (2 * (8 * 5))
240
ghci> "la" ++ ("di" ++ "da")
"ladida"
ghci> ("la" ++ "di") ++ "da"
"ladida"
```

We call this property *associativity*.
`*` is associative, and so is `++`, but `-`, for example, is not.
The expressions `(5 - 3) - 4` and `5 - (3 - 4)` result in different numbers.

By noticing and writing down these properties, we have chanced upon *monoids*!
A monoid is when you have an associative binary function and a value which acts as an identity with respect to that function.
When something acts as an identity with respect to a function, it means that when called with that function and some other value, the result is always equal to that other value.
`1` is the identity with respect to `*` and `[]` is the identity with respect to `++`.
There are a lot of other monoids to be found in the world of Haskell, which is why the `Monoid` type class exists.
It's for types which can act like monoids.
Let's see how the type class is defined:

```{.haskell:hs}
class Monoid m where
    mempty :: m
    (<>) :: m -> m -> m
    mconcat :: [m] -> m
    mconcat = foldr (<>) mempty
```

![woof dee do!!!](assets/images/functors-applicative-functors-and-monoids/balloondog.png){.right width=260 height=326}

Let's take some time and get properly acquainted with it.

First of all, we see that only concrete types can be made instances of `Monoid`, because the `m` in the type class definition doesn't take any type parameters.
This is different from `Functor` and `Applicative`, which require their instances to be type constructors which take one parameter.

The first function is `mempty`.
It's not really a function, since it doesn't take parameters, so it's a polymorphic constant, kind of like `minBound` from `Bounded`.
`mempty` represents the identity value for a particular monoid.

Next up, we have `<>`, which, as you've probably guessed, is the binary function.
It takes two values of the same type and returns a value of that type as well.
In the past this function was called `mappend`, and `<>` is still often pronounced that way.
Which is kind of unfortunate, because it implies that we're appending two things in some way.
While `++` does take two lists and append one to the other, `*` doesn't really do any appending, it just multiplies two numbers together.
When we meet other instances of `Monoid`, we'll see that most of them don't append values either, so avoid thinking in terms of appending and just think in terms of `<>` being a binary function that takes two monoid values and returns a third.

The last function in this type class definition is `mconcat`.
It takes a list of monoid values and reduces them to a single value by doing `<>` between the list's elements.
It has a default implementation, which just takes `mempty` as a starting value and folds the list from the right with `<>`.
Because the default implementation is fine for most instances, we won't concern ourselves with `mconcat` too much from now on.
When making a type an instance of `Monoid`, it suffices to just implement `mempty` and `<>`.
The reason `mconcat` is there at all is because for some instances, there might be a more efficient way to implement `mconcat`, but for most instances the default implementation is just fine.

Before moving on to specific instances of `Monoid`, let's take a brief look at the monoid laws.
We mentioned that there has to be a value that acts as the identity with respect to the binary function and that the binary function has to be associative.
It's possible to make instances of `Monoid` that don't follow these rules, but such instances are of no use to anyone because when using the `Monoid` type class, we rely on its instances acting like monoids.
Otherwise, what's the point?
That's why when making instances, we have to make sure they follow these laws:

* `mempty <> x = x`{.label .law}
* `x <> mempty = x`{.label .law}
* `(x <> y) <> z = x <> (y <> z)`{.label .law}

The first two state that `mempty` has to act as the identity with respect to `<>` and the third says that `<>` has to be associative i.e. that the order in which we use `<>` to reduce several monoid values into one doesn't matter.
Haskell doesn't enforce these laws, so we as the programmer have to be careful that our instances do indeed obey them.

### Lists are monoids 

Yes, lists are monoids!
Like we've seen, the `++` function and the empty list `[]` form a monoid.
The instance is very simple:

```{.haskell:hs}
instance Monoid [a] where
    mempty = []
    (<>) = (++)
```

Lists are an instance of the `Monoid` type class regardless of the type of the elements they hold.
Notice that we wrote `instance Monoid [a]` and not `instance Monoid []`, because `Monoid` requires a concrete type for an instance.

Giving this a test run, we encounter no surprises:

```{.haskell:hs}
ghci> [1,2,3] <> [4,5,6]
[1,2,3,4,5,6]
ghci> ("one" <> "two") <> "tree"
"onetwotree"
ghci> "one" <> ("two" <> "tree")
"onetwotree"
ghci> "one" <> "two" <> "tree"
"onetwotree"
ghci> "pang" <> mempty
"pang"
ghci> mconcat [[1,2],[3,6],[9]]
[1,2,3,6,9]
ghci> mempty :: [a]
[]
```

![smug as hell](assets/images/functors-applicative-functors-and-monoids/smug.png){.left width=157 height=144}

Notice that in the last line, we had to write an explicit type annotation, because if we just did `mempty`, GHCi wouldn't know which instance to use, so we had to say we want the list instance.
We were able to use the general type of `[a]` (as opposed to specifying `[Int]` or `[String]`) because the empty list can act as if it contains any type.

Because `mconcat` has a default implementation, we get it for free when we make something an instance of `Monoid`.
In the case of the list, `mconcat` turns out to be just `concat`.
It takes a list of lists and flattens it, because that's the equivalent of doing `++` between all the adjacent lists in a list.

The monoid laws do indeed hold for the list instance.
When we have several lists and we `<>` (or `++`) them together, it doesn't matter which ones we do first, because they're just joined at the ends anyway.
Also, the empty list acts as the identity so all is well.
Notice that monoids don't require that `a <> b` be equal to `b <> a`.
In the case of the list, they clearly aren't:

```{.haskell:hs}
ghci> "one" <> "two"
"onetwo"
ghci> "two" <> "one"
"twoone"
```

And that's okay.
The fact that for multiplication `3 * 5` and `5 * 3` are the same is just a property of multiplication, but it doesn't hold for all (and indeed, most) monoids.

### `Product` and `Sum` 

We already examined one way for numbers to be considered monoids.
Just have the binary function be `*` and the identity value `1`.
It turns out that that's not the only way for numbers to be monoids.
Another way is to have the binary function be `+` and the identity value `0`:

```{.haskell:hs}
ghci> 0 + 4
4
ghci> 5 + 0
5
ghci> (1 + 3) + 5
9
ghci> 1 + (3 + 5)
9
```

The monoid laws hold, because if you add 0 to any number, the result is that number.
And addition is also associative, so we get no problems there.
So now that there are two equally valid ways for numbers to be monoids, which way do choose?
Well, we don't have to.
Remember, when there are several ways for some type to be an instance of the same type class, we can wrap that type in a `newtype` and then make the new type an instance of the type class in a different way.
We can have our cake and eat it too.

The `Data.Monoid` module exports two types for this, namely `Product` and `Sum`.
`Product` is defined like this:

```{.haskell:hs}
newtype Product a =  Product { getProduct :: a }
    deriving (Eq, Ord, Read, Show, Bounded)
```

Simple, just a `newtype` wrapper with one type parameter along with some derived instances.
Its instance for `Monoid` goes a little something like this:

```{.haskell:hs}
instance Num a => Monoid (Product a) where
    mempty = Product 1
    Product x <> Product y = Product (x * y)
```

`mempty` is just `1` wrapped in a `Product` constructor.
`<>` pattern matches on the `Product` constructor, multiplies the two numbers and then wraps the resulting number back.
As you can see, there's a `Num a` class constraint.
So this means that `Product a` is an instance of `Monoid` for all `a`'s that are already an instance of `Num`.
To use `Product a` as a monoid, we have to do some `newtype` wrapping and unwrapping:

```{.haskell:hs}
ghci> getProduct $ Product 3 <> Product 9
27
ghci> getProduct $ Product 3 <> mempty
3
ghci> getProduct $ Product 3 <> Product 4 <> Product 2
24
ghci> getProduct . mconcat . map Product $ [3,4,2]
24
```

This is nice as a showcase of the `Monoid` type class, but no one in their right mind would use this way of multiplying numbers instead of just writing `3 * 9` and `3 * 1`.
But a bit later, we'll see how these `Monoid` instances that may seem trivial at this time can come in handy.

`Sum` is defined like `Product` and the instance is similar as well.
We use it in the same way:

```{.haskell:hs}
ghci> getSum $ Sum 2 <> Sum 9
11
ghci> getSum $ mempty <> Sum 3
3
ghci> getSum . mconcat . map Sum $ [1,2,3]
6
```

### `Any` and `All` 

Another type which can act like a monoid in two distinct but equally valid ways is `Bool`.
The first way is to have the *or* function `||` act as the binary function along with `False` as the identity value.
The way *or* works in logic is that if any of its two parameters is `True`, it returns `True`, otherwise it returns `False`.
So if we use `False` as the identity value, it will return `False` when *or*-ed with `False` and `True` when *or*-ed with `True`.
The `newtype` constructor `Any` is an instance of `Monoid` in this fashion.
It's defined like this:

```{.haskell:hs}
newtype Any = Any { getAny :: Bool }
    deriving (Eq, Ord, Read, Show, Bounded)
```

Its instance goes like so:

```{.haskell:hs}
instance Monoid Any where
        mempty = Any False
        Any x <> Any y = Any (x || y)
```

The reason it's called `Any` is because `x <> y` will be `True` if *any* one of those two is `True`.
Even if three or more `Any` wrapped `Bool`s are `<>`ed together, the result will hold `True` if any of them are `True`:

```{.haskell:hs}
ghci> getAny $ Any True <> Any False
True
ghci> getAny $ mempty <> Any True
True
ghci> getAny . mconcat . map Any $ [False, False, False, True]
True
ghci> getAny $ mempty <> mempty
False
```

The other way for `Bool` to be an instance of `Monoid` is to kind of do the opposite: have `&&` be the binary function and then make `True` the identity value.
Logical *and* will return `True` only if both of its parameters are `True`.
This is the `newtype` declaration, nothing fancy:

```{.haskell:hs}
newtype All = All { getAll :: Bool }
        deriving (Eq, Ord, Read, Show, Bounded)
```

And this is the instance:

```{.haskell:hs}
instance Monoid All where
        mempty = All True
        All x <> All y = All (x && y)
```

When we `<>` values of the `All` type, the result will be `True` only if *all* the values used in the `<>` operations are `True`:

```{.haskell:hs}
ghci> getAll $ mempty <> All True
True
ghci> getAll $ mempty <> All False
False
ghci> getAll . mconcat . map All $ [True, True, True]
True
ghci> getAll . mconcat . map All $ [True, True, False]
False
```

Just like with multiplication and addition, we usually explicitly state the binary functions instead of wrapping them in `newtype`s and then using `<>` and `mempty`.
`mconcat` seems useful for `Any` and `All`, but usually it's easier to use the `or` and `and` functions, which take lists of `Bool`s and return `True` if any of them are `True` or if all of them are `True`, respectively.

### The `Ordering` monoid 

Hey, remember the `Ordering` type?
It's used as the result when comparing things and it can have three values: `LT`, `EQ` and `GT`, which stand for *less than*, *equal* and *greater than* respectively:

```{.haskell:hs}
ghci> 1 `compare` 2
LT
ghci> 2 `compare` 2
EQ
ghci> 3 `compare` 2
GT
```

With lists, numbers and boolean values, finding monoids was just a matter of looking at already existing commonly used functions and seeing if they exhibit some sort of monoid behavior.
With `Ordering`, we have to look a bit harder to recognize a monoid, but it turns out that its `Monoid` instance is just as intuitive as the ones we've met so far and also quite useful:

```{.haskell:hs}
instance Monoid Ordering where
    mempty = EQ
    LT <> _ = LT
    EQ <> y = y
    GT <> _ = GT
```

![did anyone ORDER pizza?!?! I can't BEAR these puns!](assets/images/functors-applicative-functors-and-monoids/bear.png){.right width=330 height=339}

The instance is set up like this: when we `<>` two `Ordering` values, the one on the left is kept, unless the value on the left is `EQ`, in which case the right one is the result.
The identity is `EQ`.
At first, this may seem kind of arbitrary, but it actually resembles the way we alphabetically compare words.
We compare the first two letters and if they differ, we can already decide which word would go first in a dictionary.
However, if the first two letters are equal, then we move on to comparing the next pair of letters and repeat the process.

For instance, if we were to alphabetically compare the words `"ox"` and `"on"`, we'd first compare the first two letters of each word, see that they are equal and then move on to comparing the second letter of each word.
We see that `'x'` is alphabetically greater than `'n'`, and so we know how the words compare.
To gain some intuition for `EQ` being the identity, we can notice that if we were to cram the same letter in the same position in both words, it wouldn't change their alphabetical ordering.
`"oix"` is still alphabetically greater than and `"oin"`.

It's important to note that in the `Monoid` instance for `Ordering`, `x <> y` doesn't equal `y <> x`.
Because the first parameter is kept unless it's `EQ`, `LT <> GT` will result in `LT`, whereas `GT <> LT` will result in `GT`:

```{.haskell:hs}
ghci> LT <> GT
LT
ghci> GT <> LT
GT
ghci> mempty <> LT
LT
ghci> mempty <> GT
GT
```

OK, so how is this monoid useful?
Let's say you were writing a function that takes two strings, compares their lengths, and returns an `Ordering`.
But if the strings are of the same length, then instead of returning `EQ` right away, we want to compare them alphabetically.
One way to write this would be like so:

```{.haskell:hs}
lengthCompare :: String -> String -> Ordering
lengthCompare x y = let a = length x `compare` length y
                        b = x `compare` y
                    in  if a == EQ then b else a
```

We name the result of comparing the lengths `a` and the result of the alphabetical comparison `b` and then if it turns out that the lengths were equal, we return their alphabetical ordering.

But by employing our understanding of how `Ordering` is a monoid, we can rewrite this function in a much simpler manner:

```{.haskell:hs}
lengthCompare :: String -> String -> Ordering
lengthCompare x y = (length x `compare` length y) <>
                    (x `compare` y)
```

We can try this out:

```{.haskell:hs}
ghci> lengthCompare "zen" "ants"
LT
ghci> lengthCompare "zen" "ant"
GT
```

Remember, when we use `<>`, its left parameter is always kept unless it's `EQ`, in which case the right one is kept.
That's why we put the comparison that we consider to be the first, more important criterion as the first parameter.
If we wanted to expand this function to also compare for the number of vowels and set this to be the second most important criterion for comparison, we'd just modify it like this:

```{.haskell:hs}
lengthCompare :: String -> String -> Ordering
lengthCompare x y = (length x `compare` length y) <>
                    (vowels x `compare` vowels y) <>
                    (x `compare` y)
    where vowels = length . filter (`elem` "aeiou")
```

We made a helper function, which takes a string and tells us how many vowels it has by first filtering it only for letters that are in the string `"aeiou"` and then applying `length` to that.

```{.haskell:hs}
ghci> lengthCompare "zen" "anna"
LT
ghci> lengthCompare "zen" "ana"
LT
ghci> lengthCompare "zen" "ann"
GT
```

Very cool.
Here, we see how in the first example the lengths are found to be different and so `LT` is returned, because the length of `"zen"` is less than the length of `"anna"`.
In the second example, the lengths are the same, but the second string has more vowels, so `LT` is returned again.
In the third example, they both have the same length and the same number of vowels, so they're compared alphabetically and `"zen"` wins.

The `Ordering` monoid is very cool because it allows us to easily compare things by many different criteria and put those criteria in an order themselves, ranging from the most important to the least.

### `Maybe` the monoid 

Let's take a look at the various ways that `Maybe a` can be made an instance of `Monoid` and what those instances are useful for.

One way is to treat `Maybe a` as a monoid only if its type parameter `a` is a monoid as well and then implement `<>` in such a way that it uses the `<>` operation of the values that are wrapped with `Just`.
We use `Nothing` as the identity, and so if one of the two values that we're `<>`ing is `Nothing`, we keep the other value.
Here's the instance declaration:

```{.haskell:hs}
instance Monoid a => Monoid (Maybe a) where
    mempty = Nothing
    Nothing <> m = m
    m <> Nothing = m
    Just m1 <> Just m2 = Just (m1 <> m2)
```

Notice the class constraint.
It says that `Maybe a` is an instance of `Monoid` only if `a` is an instance of `Monoid`.
If we `<>` something with a `Nothing`, the result is that something.
If we `<>` two `Just` values, the contents of the `Just`s get `<>`ed and then wrapped back in a `Just`.
We can do this because the class constraint ensures that the type of what's inside the `Just` is an instance of `Monoid`.

```{.haskell:hs}
ghci> Nothing <> Just "andy"
Just "andy"
ghci> Just LT <> Nothing
Just LT
ghci> Just (Sum 3) <> Just (Sum 4)
Just (Sum {getSum = 7})
```

This comes in use when you're dealing with monoids as results of computations that may have failed.
Because of this instance, we don't have to check if the computations have failed by seeing if they're a `Nothing` or `Just` value; we can just continue to treat them as normal monoids.

But what if the type of the contents of the `Maybe` aren't an instance of `Monoid`?
Notice that in the previous instance declaration, the only case where we have to rely on the contents being monoids is when both parameters of `<>` are `Just` values.
But if we don't know if the contents are monoids, we can't use `<>` between them, so what are we to do?
Well, one thing we can do is to just discard the second value and keep the first one.
For this, the `First a` type exists and this is its definition:

```{.haskell:hs}
newtype First a = First { getFirst :: Maybe a }
    deriving (Eq, Ord, Read, Show)
```

We take a `Maybe a` and we wrap it with a `newtype`.
The `Monoid` instance is as follows:

```{.haskell:hs}
instance Monoid (First a) where
    mempty = First Nothing
    First (Just x) <> _ = First (Just x)
    First Nothing <> x = x
```

Just like we said.
`mempty` is just a `Nothing` wrapped with the `newtype` constructor `First`.
If `<>`'s first parameter is a `Just` value, we ignore the second one.
If the first one is a `Nothing`, then we present the second parameter as a result, regardless of whether it's a `Just` or a `Nothing`:

```{.haskell:hs}
ghci> getFirst $ First (Just 'a') <> First (Just 'b')
Just 'a'
ghci> getFirst $ First Nothing <> First (Just 'b')
Just 'b'
ghci> getFirst $ First (Just 'a') <> First Nothing
Just 'a'
```

`First` is useful when we have a bunch of `Maybe` values and we just want to know if any of them is a `Just`.
The `mconcat` function comes in handy:

```{.haskell:hs}
ghci> getFirst . mconcat . map First $ [Nothing, Just 9, Just 10]
Just 9
```

If we want a monoid on `Maybe a` such that the second parameter is kept if both parameters of `<>` are `Just` values, `Data.Monoid` provides a `Last a` type, which works like `First a`, only the last non-`Nothing` value is kept when `<>`ing and using `mconcat`:

```{.haskell:hs}
ghci> getLast . mconcat . map Last $ [Nothing, Just 9, Just 10]
Just 10
ghci> getLast $ Last (Just "one") <> Last (Just "two")
Just "two"
```

### Using monoids to fold data structures 

One of the more interesting ways to put monoids to work is to make them help us define folds over various data structures.
So far, we've only done folds over lists, but lists aren't the only data structure that can be folded over.
We can define folds over almost any data structure.
Trees especially lend themselves well to folding.

Because there are so many data structures that work nicely with folds, the `Foldable`{.label .class} type class was introduced.
Much like `Functor` is for things that can be mapped over, `Foldable` is for things that can be folded up!
It can be found in `Data.Foldable` and because it exports functions whose names clash with the ones from the `Prelude`, it's best imported qualified (and served with basil):

```{.haskell:hs}
import qualified Foldable as F
```

To save ourselves precious keystrokes, we've chosen to import it qualified as `F`.
Alright, so what are some of the functions that this type class defines?
Well, among them are `foldr`, `foldl`, `foldr1` and `foldl1`.
Huh?
But we already know these functions, what's so new about this?
Let's compare the types of `Foldable`'s `foldr` and the `foldr` from the `Prelude` to see how they differ:

```{.haskell:hs}
ghci> :t foldr
foldr :: (a -> b -> b) -> b -> [a] -> b
ghci> :t F.foldr
F.foldr :: (F.Foldable t) => (a -> b -> b) -> b -> t a -> b
```

Ah!
So whereas `foldr` takes a list and folds it up, the `foldr` from `Data.Foldable` accepts any type that can be folded up, not just lists!
As expected, both `foldr` functions do the same for lists:

```{.haskell:hs}
ghci> foldr (*) 1 [1,2,3]
6
ghci> F.foldr (*) 1 [1,2,3]
6
```

Okay then, what are some other data structures that support folds?
Well, there's the `Maybe` we all know and love!

```{.haskell:hs}
ghci> F.foldl (+) 2 (Just 9)
11
ghci> F.foldr (||) False (Just True)
True
```

But folding over a `Maybe` value isn't terribly interesting, because when it comes to folding, it just acts like a list with one element if it's a `Just` value and as an empty list if it's `Nothing`.
So let's examine a data structure that's a little more complex then.

Remember the tree data structure from the [Making Our Own Types and Typeclasses](making-our-own-types-and-typeclasses.html#recursive-data-structures) chapter?
We defined it like this:

```{.haskell:hs}
data Tree a = Empty | Node a (Tree a) (Tree a) deriving (Show, Read, Eq)
```

We said that a tree is either an empty tree that doesn't hold any values or it's a node that holds one value and also two other trees.
After defining it, we made it an instance of `Functor` and with that we gained the ability to `fmap` functions over it.
Now, we're going to make it an instance of `Foldable` so that we get the ability to fold it up.
One way to make a type constructor an instance of `Foldable` is to just directly implement `foldr` for it.
But another, often much easier way, is to implement the `foldMap` function, which is also a part of the `Foldable` type class.
The `foldMap` function has the following type:

```{.haskell:hs}
foldMap :: (Monoid m, Foldable t) => (a -> m) -> t a -> m
```

Its first parameter is a function that takes a value of the type that our foldable structure contains (denoted here with `a`) and returns a monoid value.
Its second parameter is a foldable structure that contains values of type `a`.
It maps that function over the foldable structure, thus producing a foldable structure that contains monoid values.
Then, by doing `<>` between those monoid values, it joins them all into a single monoid value.
This function may sound kind of odd at the moment, but we'll see that it's very easy to implement.
What's also cool is that implementing this function is all it takes for our type to be made an instance of `Foldable`.
So if we just implement `foldMap` for some type, we get `foldr` and `foldl` on that type for free!

This is how we make `Tree` an instance of `Foldable`:

```{.haskell:hs}
instance F.Foldable Tree where
    foldMap f Empty = mempty
    foldMap f (Node x l r) = F.foldMap f l <>
                             f x           <>
                             F.foldMap f r
```

![find the visual pun or whatever](assets/images/functors-applicative-functors-and-monoids/accordion.png){.right width=366 height=280}

We think like this: if we are provided with a function that takes an element of our tree and returns a monoid value, how do we reduce our whole tree down to one single monoid value?
When we were doing `fmap` over our tree, we applied the function that we were mapping to a node and then we recursively mapped the function over the left subtree as well as the right one.
Here, we're tasked with not only mapping a function, but with also joining up the results into a single monoid value by using `<>`.
First we consider the case of the empty tree --- a sad and lonely tree that has no values or subtrees.
It doesn't hold any value that we can give to our monoid-making function, so we just say that if our tree is empty, the monoid value it becomes is `mempty`.

The case of a non-empty node is a bit more interesting.
It contains two subtrees as well as a value.
In this case, we recursively `foldMap` the same function `f` over the left and the right subtrees.
Remember, our `foldMap` results in a single monoid value.
We also apply our function `f` to the value in the node.
Now we have three monoid values (two from our subtrees and one from applying `f` to the value in the node) and we just have to bang them together into a single value.
For this purpose we use `<>`, and naturally the left subtree comes first, then the node value and then the right subtree.

Notice that we didn't have to provide the function that takes a value and returns a monoid value.
We receive that function as a parameter to `foldMap` and all we have to decide is where to apply that function and how to join up the resulting monoids from it.

Now that we have a `Foldable` instance for our tree type, we get `foldr` and `foldl` for free!
Consider this tree:

```{.haskell:hs}
testTree = Node 5
            (Node 3
                (Node 1 Empty Empty)
                (Node 6 Empty Empty)
            )
            (Node 9
                (Node 8 Empty Empty)
                (Node 10 Empty Empty)
            )
```

It has `5` at its root and then its left node has `3` with `1` on the left and `6` on the right.
The root's right node has a `9` and then an `8` to its left and a `10` on the far right side.
With a `Foldable` instance, we can do all of the folds that we can do on lists:

```{.haskell:hs}
ghci> F.foldl (+) 0 testTree
42
ghci> F.foldl (*) 1 testTree
64800
```

And also, `foldMap` isn't only useful for making new instances of `Foldable`; it comes in handy for reducing our structure to a single monoid value.
For instance, if we want to know if any number in our tree is equal to `3`, we can do this:

```{.haskell:hs}
ghci> getAny $ F.foldMap (\x -> Any $ x == 3) testTree
True
```

Here, `\x -> Any $ x == 3` is a function that takes a number and returns a monoid value, namely a `Bool` wrapped in `Any`.
`foldMap` applies this function to every element in our tree and then reduces the resulting monoids into a single monoid with `<>`.
If we do this:

```{.haskell:hs}
ghci> getAny $ F.foldMap (\x -> Any $ x > 15) testTree
False
```

All of the nodes in our tree would hold the value `Any False` after having the function in the lambda applied to them.
But to end up `True`, `<>` for `Any` has to have at least one `True` value as a parameter.
That's why the final result is `False`, which makes sense because no value in our tree is greater than `15`.

We can also easily turn our tree into a list by doing a `foldMap` with the `\x -> [x]` function.
By first projecting that function onto our tree, each element becomes a singleton list.
The `<>` action that takes place between all those singleton list results in a single list that holds all of the elements that are in our tree:

```{.haskell:hs}
ghci> F.foldMap (\x -> [x]) testTree
[1,3,6,5,8,9,10]
```

What's cool is that all of these trick aren't limited to trees, they work on any instance of `Foldable`.

