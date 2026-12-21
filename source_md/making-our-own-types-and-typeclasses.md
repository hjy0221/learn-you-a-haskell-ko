---
chapter: 8
title: "직접 만드는 타입과 타입 클래스"
---

이전 장들에서는 하스켈의 기존 타입과 타입 클래스 몇 가지를 다뤘습니다.
이번 장에서는 타입과 타입 클래스를 직접 만들고 활용하는 방법을 배웁니다!

## 대수적 자료형(algebraic data type) 소개 {#algebraic-data-types}

지금까지 많은 자료형을 만났습니다.
`Bool`, `Int`, `Char`, `Maybe` 등입니다.
하지만 직접 만드는 방법은 무엇일까요?
한 가지 방법은 `data` 키워드를 사용해 타입을 정의하는 것입니다.
표준 라이브러리에서 `Bool` 타입이 어떻게 정의되는지 살펴봅시다.

```{.haskell:hs}
data Bool = False | True
```

`data`는 새로운 자료형을 정의한다는 뜻입니다.
`=` 앞부분은 타입을 나타내며, 여기서는 `Bool`입니다.
`=` 뒤부분들은 **값 생성자(value constructor)**입니다.
이 타입이 가질 수 있는 서로 다른 값들을 지정합니다.
`|`는 *또는*이라고 읽습니다.
따라서 `Bool` 타입은 `True` 또는 `False` 값을 가질 수 있다고 읽을 수 있습니다.
타입 이름과 값 생성자 모두 대문자로 시작해야 합니다.

비슷한 방식으로 `Int` 타입이 다음처럼 정의된다고 생각할 수 있습니다.

```{.haskell:hs}
data Int = -2147483648 | -2147483647 | ... | -1 | 0 | 1 | 2 | ... | 2147483647
```

![원시인](assets/images/making-our-own-types-and-typeclasses/caveman.png){.left width=220 height=215}

처음과 마지막 값 생성자는 `Int`이 가질 수 있는 최솟값과 최댓값입니다.
실제로 이렇게 정의되지는 않습니다. 수많은 숫자들을 생략해서 줄임표가 있으며 설명을 위한 예제일 뿐입니다.

이제 하스켈에서 도형을 어떻게 표현할지 생각해 봅시다.
한 가지 방법은 튜플을 사용하는 것입니다.
원은 `(43.1, 55.0, 10.4)`로 나타낼 수 있고 첫 번째와 두 번째 필드는 원의 중심 좌표이며 세 번째는 반지름입니다.
괜찮아 보이지만 이는 3차원 벡터나 다른 무엇이든 나타낼 수 있습니다.
더 좋은 해결책은 도형을 표현하는 자체 타입을 만드는 것입니다.
도형은 원 또는 직사각형일 수 있다고 합시다.
다음과 같습니다.

```{.haskell:hs}
data Shape = Circle Float Float Float | Rectangle Float Float Float Float
```

이것은 무엇일까요?
다음처럼 생각해 보세요.
`Circle` 값 생성자는 부동소수점 수를 받는 필드를 세 개 가집니다.
값 생성자를 작성할 때 뒤에 타입을 추가할 수 있고 그 타입들은 생성자가 포함할 값들을 정의합니다.
여기서 첫 두 필드는 중심 좌표이고 세 번째는 반지름입니다.
`Rectangle` 값 생성자는 부동소수점 수를 받아들이는 네 개의 필드가 있습니다.
첫 두 개는 왼쪽 위 모서리의 좌표이고 나머지 두 개는 오른쪽 아래 모서리의 좌표입니다.

필드라고 했지만 사실 매개변수를 뜻합니다.
값 생성자는 실제로 자료형의 값을 최종적으로 반환하는 함수입니다.
이 두 값 생성자의 타입 시그니처를 살펴봅시다.

```{.haskell:hs}
ghci> :t Circle
Circle :: Float -> Float -> Float -> Shape
ghci> :t Rectangle
Rectangle :: Float -> Float -> Float -> Float -> Shape
```

멋지군요. 값 생성자는 다른 것과 마찬가지로 함수입니다.
누가 상상했을까요?
도형을 받아 넓이를 반환하는 함수를 만들겠습니다.

```{.haskell:hs}
surface :: Shape -> Float
surface (Circle _ _ r) = pi * r ^ 2
surface (Rectangle x1 y1 x2 y2) = (abs $ x2 - x1) * (abs $ y2 - y1)
```

우선 주목할 것은 타입 선언입니다.
함수가 도형을 받아 부동소수점 수를 반환한다고 합니다.
`Circle`가 타입이 아니라 `Shape`가 타입이므로 `Circle -> Float`의 타입 선언을 작성할 수는 없습니다.
`True -> Int`라는 타입 선언의 함수를 작성할 수 없는 것과 마찬가지입니다.
다음으로 생성자에 대해 패턴 매칭할 수 있다는 것을 알 수 있습니다.
앞서 `[]`, `False`, `5` 같은 값에 패턴 매칭할 때 이미 생성자에 대해 매칭했습니다(사실 늘 해왔습니다). 단 그 값들에는 필드가 없었습니다.
생성자를 쓰고 필드를 이름에 바인딩하면 됩니다.
반지름에 관심이 있으므로 원의 위치를 알려 주는 처음 두 필드는 신경 쓰지 않습니다.

```{.haskell:hs}
ghci> surface $ Circle 10 20 10
314.15927
ghci> surface $ Rectangle 0 0 100 100
10000.0
```

좋아요, 작동합니다!
그러나 프롬프트에서 `Circle 10 20 5`을 직접 출력하면 오류를 얻습니다.
하스켈이 우리 자료형을 문자열로 표시하는 방법을 (아직) 모르기 때문입니다.
프롬프트에서 값을 출력할 때 먼저 `show` 함수를 실행하여 값의 문자열 표현을 얻고 터미널에 출력한다는 사실을 기억하세요.
우리 `Shape` 타입이 `Show` 타입 클래스에 속하게 하려면 다음처럼 수정합니다.

```{.haskell:hs}
data Shape = Circle Float Float Float | Rectangle Float Float Float Float deriving (Show)
```

지금은 자동 유도에 대해 너무 신경 쓰지 않겠습니다.
`data` 선언 끝에 `deriving (Show)`을 추가하면 하스켈이 마법처럼 해당 타입을 `Show` 타입 클래스에 속하게 한다고만 알아둡시다.
이제 다음처럼 할 수 있습니다.

```{.haskell:hs}
ghci> Circle 10 20 5
Circle 10.0 20.0 5.0
ghci> Rectangle 50 230 60 90
Rectangle 50.0 230.0 60.0 90.0
```

값 생성자는 함수이므로 매핑하거나 부분 적용하는 등 모든 것을 할 수 있습니다.
반지름이 다른 동심원들의 리스트를 원하면 다음처럼 할 수 있습니다.

```{.haskell:hs}
ghci> map (Circle 10 20) [4,5,6,6]
[Circle 10.0 20.0 4.0,Circle 10.0 20.0 5.0,Circle 10.0 20.0 6.0,Circle 10.0 20.0 6.0]
```

우리 자료형도 좋지만 더 좋아질 수 있습니다.
2차원 공간의 점을 정의하는 중간 자료형을 만들겠습니다.
그 자료형을 사용하여 도형을 더 이해하기 쉽게 만들 수 있습니다.

```{.haskell:hs}
data Point = Point Float Float deriving (Show)
data Shape = Circle Point Float | Rectangle Point Point deriving (Show)
```

점을 정의할 때 자료형과 값 생성자에 같은 이름을 썼다는 점에 주목하세요.
특별한 의미는 없지만 값 생성자가 하나라면 타입 이름과 같은 이름을 쓰는 것은 흔한 일입니다.
이제 `Circle`에는 두 필드가 있는데 하나는 `Point` 타입이고 다른 하나는 `Float` 타입입니다.
어떤 것이 무엇인지 이해하기 쉬워집니다.
직사각형도 마찬가지입니다.
변경 사항을 반영하도록 `surface` 함수를 조정해야 합니다.

```{.haskell:hs}
surface :: Shape -> Float
surface (Circle _ r) = pi * r ^ 2
surface (Rectangle (Point x1 y1) (Point x2 y2)) = (abs $ x2 - x1) * (abs $ y2 - y1)
```

바꿔야 했던 것은 패턴뿐입니다.
원 패턴에서 점 전체를 무시했습니다.
직사각형 패턴에서는 점의 필드를 얻기 위해 중첩된 패턴 매칭을 사용했습니다.
어떤 이유로든 점 자체를 참조하고 싶다면 as 패턴을 사용할 수 있었습니다.

```{.haskell:hs}
ghci> surface (Rectangle (Point 0 0) (Point 100 100))
10000.0
ghci> surface (Circle (Point 0 0) 24)
1809.5574
```

도형을 조금 이동시키는 함수는 어떨까요?
도형과 x축 이동량, y축 이동량을 받아 크기는 같지만 다른 위치에 있는 새 도형을 반환합니다.

```{.haskell:hs}
nudge :: Shape -> Float -> Float -> Shape
nudge (Circle (Point x y) r) a b = Circle (Point (x+a) (y+b)) r
nudge (Rectangle (Point x1 y1) (Point x2 y2)) a b = Rectangle (Point (x1+a) (y1+b)) (Point (x2+a) (y2+b))
```

아주 직관적입니다.
도형의 위치를 나타내는 점들에 이동량을 더합니다.

```{.haskell:hs}
ghci> nudge (Circle (Point 34 34) 10) 5 10
Circle (Point 39.0 44.0) 10.0
```

점을 직접 다루고 싶지 않다면 원점에 일정 크기의 도형을 생성한 다음 이동시키는 보조 함수를 만들 수 있습니다.

```{.haskell:hs}
baseCircle :: Float -> Shape
baseCircle r = Circle (Point 0 0) r

baseRect :: Float -> Float -> Shape
baseRect width height = Rectangle (Point 0 0) (Point width height)
```

```{.haskell:hs}
ghci> nudge (baseRect 40 100) 60 23
Rectangle (Point 60.0 23.0) (Point 100.0 123.0)
```

물론 모듈에서 자료형을 내보낼 수도 있습니다.
내보낼 함수들과 함께 타입을 작성하고 괄호를 추가한 다음 내보낼 값 생성자들을 쉼표로 구분해 지정하세요.
특정 타입의 모든 값 생성자를 내보내려면 `..`라고 쓰면 됩니다.

여기서 정의한 함수와 타입을 모듈에서 내보내려면 다음과 같이 시작할 수 있습니다.

```{.haskell:hs}
module Shapes
( Point(..)
, Shape(..)
, surface
, nudge
, baseCircle
, baseRect
) where
```

`Shape(..)`을 작성해 `Shape`의 모든 값 생성자를 내보냈으므로 모듈을 임포트한 사람은 `Rectangle`과 `Circle` 값 생성자를 사용해 도형을 만들 수 있습니다.
`Shape (Rectangle, Circle)`라고 작성하는 것과 같습니다.

내보내기 문에 `Shape`만 작성하여 `Shape`의 값 생성자를 하나도 내보내지 않을 수도 있습니다.
그러면 모듈을 임포트하는 사람은 보조 함수 `baseCircle`와 `baseRect`로만 도형을 만들 수 있습니다.
`Data.Map`이 이런 접근 방식을 사용합니다.
값 생성자를 내보내지 않으므로 `Map.Map [(1,2),(3,4)]`으로 맵을 만들 수 없습니다.
그러나 `Map.fromList` 같은 보조 함수를 사용해 맵을 만들 수 있습니다.
값 생성자는 필드를 매개변수로 받아 어떤 타입(예컨대 `Shape`)의 값을 반환하는 함수라는 사실을 기억하세요.
따라서 내보내지 않기로 정하면 모듈을 임포트하는 사람이 해당 함수를 쓰지 못하게 할 뿐입니다. 그 타입을 반환하는 다른 함수가 내보내진다면 이를 사용하여 사용자 정의 자료형의 값을 만들 수 있습니다.

자료형의 값 생성자를 내보내지 않음으로써 구현을 숨기는 방식으로 자료형을 더 추상적으로 만들 수 있습니다.
또한 모듈을 사용하는 사람은 값 생성자에 대해 패턴 매칭할 수 없습니다.

## 레코드 문법 {#record-syntax}

![레코드](assets/images/making-our-own-types-and-typeclasses/record.png){.right width=208 height=97}

좋습니다. 사람을 묘사하는 자료형을 만들라는 과제를 받았습니다.
저장할 정보는 이름, 성, 나이, 키, 전화번호, 좋아하는 아이스크림 맛입니다.
여러분은 모르겠지만 저는 사람에 대해 알고 싶은 것이 이게 전부입니다.
시도해 봅시다!

```{.haskell:hs}
data Person = Person String String Int Float String String deriving (Show)
```

좋습니다.
첫 번째 필드는 이름, 두 번째는 성, 세 번째는 나이 등입니다.
사람을 한 명 만들어 봅시다.

```{.haskell:hs}
ghci> let guy = Person "Buddy" "Finklestein" 43 184.2 "526-2928" "Chocolate"
ghci> guy
Person "Buddy" "Finklestein" 43 184.2 "526-2928" "Chocolate"
```

조금 읽기 어렵지만 꽤 멋집니다.
사람의 개별 정보를 가져오는 함수를 만들려면 어떻게 할까요?
사람의 이름을 가져오는 함수, 성을 가져오는 함수 등입니다.
대략 다음과 같이 정의해야 합니다.

```{.haskell:hs}
firstName :: Person -> String
firstName (Person firstname _ _ _ _ _) = firstname

lastName :: Person -> String
lastName (Person _ lastname _ _ _ _) = lastname

age :: Person -> Int
age (Person _ _ age _ _ _) = age

height :: Person -> Float
height (Person _ _ _ height _ _) = height

phoneNumber :: Person -> String
phoneNumber (Person _ _ _ _ number _) = number

flavor :: Person -> String
flavor (Person _ _ _ _ _ flavor) = flavor
```

휴!
이걸 쓰는 일은 전혀 즐겁지 않았습니다!
작성하기 매우 번거롭고 지루하지만 이 방법은 작동합니다.

```{.haskell:hs}
ghci> let guy = Person "Buddy" "Finklestein" 43 184.2 "526-2928" "Chocolate"
ghci> firstName guy
"Buddy"
ghci> height guy
184.2
ghci> flavor guy
"Chocolate"
```

더 좋은 방법이 있을 거라고요!
안타깝지만 없습니다.

농담입니다. 있습니다.
하하하!
하스켈을 만든 사람들은 매우 똑똑했고 이런 상황을 예상했습니다.
자료형을 작성하는 대체 방법을 포함시켰습니다.
레코드 문법(record syntax)을 사용해 위 기능을 구현하는 방법은 다음과 같습니다.

```{.haskell:hs}
data Person = Person { firstName :: String
                     , lastName :: String
                     , age :: Int
                     , height :: Float
                     , phoneNumber :: String
                     , flavor :: String
                     } deriving (Show)
```

필드의 타입들을 공백으로 구분해 차례대로 적는 대신 중괄호를 사용합니다.
먼저 `firstName` 같은 필드 이름을 쓰고 이중 콜론 `::`(Paamayim Nekudotayim이라고도 하죠, 하하)를 쓴 후 타입을 지정합니다.
결과 자료형은 완전히 같습니다.
가장 큰 장점은 자료형의 필드를 조회하는 함수를 만들어 준다는 것입니다.
레코드 문법을 사용해 이 자료형을 만들면 하스켈이 `firstName`, `lastName`, `age`, `height`, `phoneNumber`, `flavor` 함수들을 자동으로 만듭니다.

```{.haskell:hs}
ghci> :t flavor
flavor :: Person -> String
ghci> :t firstName
firstName :: Person -> String
```

레코드 문법의 또 다른 이점이 있습니다.
타입에 `Show`를 유도할 때 레코드 문법으로 타입을 정의하고 값을 만들면 다르게 표시됩니다.
자동차를 표현하는 타입이 있다고 합시다.
제조사, 모델명, 생산 연도를 기록하고 싶습니다.
보세요.

```{.haskell:hs}
data Car = Car String String Int deriving (Show)
```

```{.haskell:hs}
ghci> Car "Ford" "Mustang" 1967
Car "Ford" "Mustang" 1967
```

레코드 문법을 사용해 정의했다면 다음과 같이 새 자동차를 만들 수 있습니다.

```{.haskell:hs}
data Car = Car {company :: String, model :: String, year :: Int} deriving (Show)
```

```{.haskell:hs}
ghci> Car {company="Ford", model="Mustang", year=1967}
Car {company = "Ford", model = "Mustang", year = 1967}
```

새 자동차를 만들 때 모든 필드를 나열하기만 하면 반드시 올바른 순서로 놓을 필요는 없습니다.
그러나 레코드 문법을 쓰지 않는다면 순서대로 지정해야 합니다.

생성자에 필드가 여러 개 있고 어느 필드가 무엇인지 명확하지 않을 때 레코드 문법을 사용하세요.
`data Vector = Vector Int Int Int`으로 3차원 벡터 자료형을 만든다면 필드들이 벡터의 성분이라는 점이 명확합니다.
그러나 `Person` 및 `Car` 타입에서는 그렇지 않았고 레코드 문법의 이점을 크게 얻었습니다.

## 타입 매개변수 {#type-parameters}

값 생성자는 매개변수로 값들을 받아 새 값을 만들 수 있습니다.
예를 들어 `Car` 생성자는 값 세 개를 받아 자동차 값을 만듭니다.
비슷하게 **타입 생성자(type constructor)**는 타입을 매개변수로 받아 새 타입을 만들 수 있습니다.
처음에는 너무 메타적인 이야기처럼 들릴 수 있지만 그렇게 복잡하지 않습니다.
C++의 템플릿에 익숙하다면 비슷한 점을 찾을 수 있습니다.
타입 매개변수가 실제로 어떻게 동작하는지 명확하게 이해하기 위해 이미 만난 타입의 구현을 살펴봅시다.

```{.haskell:hs}
data Maybe a = Nothing | Just a
```

![예티](assets/images/making-our-own-types-and-typeclasses/yeti.png){.left width=209 height=260}

여기서 `a`는 타입 매개변수입니다.
그리고 타입 매개변수가 있으므로 `Maybe`를 타입 생성자라고 부릅니다.
이 자료형이 `Nothing`이 아닐 때 무엇을 담기를 원하는지에 따라 타입 생성자는 `Maybe Int`, `Maybe Car`, `Maybe String` 등의 타입을 만들어 낼 수 있습니다.
단순히 `Maybe` 타입인 값은 있을 수 없습니다. 그것은 타입 그 자체가 아니라 타입 생성자이기 때문입니다.
값이 속할 수 있는 실제 타입이 되려면 모든 타입 매개변수가 채워져 있어야 합니다.

그래서 `Char`를 타입 매개변수로 `Maybe`에 전달하면 `Maybe Char` 타입을 얻습니다.
예를 들어 `Just 'a'` 값의 타입은 `Maybe Char`입니다.

모르고 있었을 수도 있지만 `Maybe`를 사용하기 전부터 타입 매개변수를 가진 타입을 사용했습니다.
그 타입은 리스트 타입입니다.
문법적인 편의가 적용되어 있지만 리스트 타입은 매개변수를 받아 구체적인 타입을 생성합니다.
값은 `[Int]` 타입, `[Char]` 타입, `[[String]]` 타입일 수 있지만 단순히 `[]`라는 타입을 가질 수는 없습니다.

`Maybe` 타입을 사용해 봅시다.

```{.haskell:hs}
ghci> Just "Haha"
Just "Haha"
ghci> Just 84
Just 84
ghci> :t Just "Haha"
Just "Haha" :: Maybe [Char]
ghci> :t Just 84
Just 84 :: (Num t) => Maybe t
ghci> :t Nothing
Nothing :: Maybe a
ghci> Just 10 :: Maybe Double
Just 10.0
```

타입 매개변수를 사용하면 자료형에 담을 값의 타입에 따라 여러 구체 타입을 만들 수 있어 유용합니다.
`:t Just "Haha"`을 실행하면 타입 추론 엔진은 `Just a`의 `a`가 문자열이면 `Maybe a`의 `a` 역시 문자열이어야 하므로 `Maybe [Char]` 타입이라고 추론합니다.

`Nothing`의 타입이 `Maybe a`라는 점에 주목하세요.
그 타입은 다형적입니다.
어떤 함수가 매개변수로 `Maybe Int`를 요구한다면 `Nothing`을 전달할 수 있습니다. 어차피 `Nothing`은 값을 포함하지 않으므로 상관없습니다.
`Maybe a` 타입은 필요하면 `Maybe Int`처럼 동작할 수 있습니다. `5`가 `Int` 또는 `Double`처럼 동작할 수 있는 것과 같습니다.
마찬가지로 빈 리스트의 타입은 `[a]`입니다.
빈 리스트는 무엇의 리스트로도 동작할 수 있습니다.
따라서 `[1,2,3] ++ []`와 `["ha","ha","ha"] ++ []`을 할 수 있습니다.

타입 매개변수를 사용하는 것은 매우 유용하지만 의미가 있을 때만 그렇습니다.
보통 `Maybe a` 타입처럼 내부에 담는 값의 타입에 관계없이 자료형이 잘 동작할 때 사용합니다.
타입이 일종의 상자 역할을 한다면 사용하는 것이 좋습니다.
`Car` 자료형을 다음 형태에서

```{.haskell:hs}
data Car = Car { company :: String
               , model :: String
               , year :: Int
               } deriving (Show)
```

다음과 같이 바꿀 수 있습니다.

```{.haskell:hs}
data Car a b c = Car { company :: a
                     , model :: b
                     , year :: c
                     } deriving (Show)
```

하지만 실제로 이점을 얻을까요?
아마 아닐 것입니다. 결국 `Car String String Int` 타입에서만 동작하는 함수를 정의하게 되기 때문입니다.
예를 들어 `Car`의 첫 번째 정의를 사용하면 자동차의 속성을 보기 좋은 짧은 텍스트로 표시하는 함수를 만들 수 있습니다.

```{.haskell:hs}
tellCar :: Car -> String
tellCar (Car {company = c, model = m, year = y}) = "This " ++ c ++ " " ++ m ++ " was made in " ++ show y
```

```{.haskell:hs}
ghci> let stang = Car {company="Ford", model="Mustang", year=1967}
ghci> tellCar stang
"This Ford Mustang was made in 1967"
```

귀여운 작은 함수입니다!
타입 선언도 귀엽고 잘 동작합니다.
그런데 `Car`가 `Car a b c`였다면 어떨까요?

```{.haskell:hs}
tellCar :: (Show a) => Car String String a -> String
tellCar (Car {company = c, model = m, year = y}) = "This " ++ c ++ " " ++ m ++ " was made in " ++ show y
```

이 함수가 `(Show a) => Car String String a`라는 `Car` 타입을 받도록 강제해야 할 것입니다.
타입 시그니처가 더 복잡해졌고 실제 이점은 `c`의 타입으로 `Show` 타입 클래스의 인스턴스인 모든 타입을 사용할 수 있다는 것뿐입니다.

```{.haskell:hs}
ghci> tellCar (Car "Ford" "Mustang" 1967)
"This Ford Mustang was made in 1967"
ghci> tellCar (Car "Ford" "Mustang" "nineteen sixty seven")
"This Ford Mustang was made in \"nineteen sixty seven\""
ghci> :t Car "Ford" "Mustang" 1967
Car "Ford" "Mustang" 1967 :: (Num t) => Car [Char] [Char] t
ghci> :t Car "Ford" "Mustang" "nineteen sixty seven"
Car "Ford" "Mustang" "nineteen sixty seven" :: Car [Char] [Char] [Char]
```

![미어캣](assets/images/making-our-own-types-and-typeclasses/meekrat.png){.right width=150 height=267}

하지만 실제로는 대부분 `Car String String Int`를 사용하게 될 것이므로 `Car` 타입을 매개변수화할 가치가 크지 않아 보입니다.
보통 자료형의 여러 값 생성자 안에 담긴 타입이 해당 자료형의 동작에 크게 중요하지 않을 때 타입 매개변수를 사용합니다.
무언가의 리스트는 그저 무언가의 리스트이며 원소의 타입이 무엇이든 여전히 동작합니다.
숫자 리스트의 합을 구하려 한다면 나중에 합을 구하는 함수에서 특별히 숫자 리스트를 원한다고 지정할 수 있습니다.
`Maybe`도 마찬가지입니다.
`Maybe`는 아무것도 없거나 무언가 하나 있다는 선택지를 나타냅니다.
그 무언가의 타입은 중요하지 않습니다.

이미 만난 매개변수화된 타입의 또 다른 예는 `Data.Map`의 `Map k v`입니다.
`k`는 맵에 있는 키의 타입이고 `v`는 값의 타입입니다.
타입 매개변수가 매우 유용한 좋은 예입니다.
맵을 매개변수화하면 키의 타입이 `Ord` 타입 클래스에 속하는 한 어떤 타입에서 다른 어떤 타입으로도 매핑할 수 있습니다.
매핑 타입을 직접 정의한다면 `data` 선언에 타입 클래스 제약을 추가할 수 있습니다.

```{.haskell:hs}
data (Ord k) => Map k v = ...
```

그러나 하스켈에는 **data 선언에 타입 클래스 제약을 절대로 추가하지 않는다**는 강력한 관례가 있습니다.
왜일까요?
얻는 이점은 크지 않은데 필요 없는 곳에서도 더 많은 클래스 제약을 작성하게 되기 때문입니다.
`Map k v`의 `data` 선언에 `Ord k` 제약을 넣든 안 넣든 키의 순서를 정할 수 있다고 가정하는 함수에는 제약을 넣어야 합니다.
하지만 data 선언에 제약을 넣지 않으면 키를 정렬할 수 있는지가 중요하지 않은 함수의 타입 선언에 `(Ord k) =>`를 넣지 않아도 됩니다.
그런 함수의 예는 매핑을 받아 연관 리스트로 변환하기만 하는 `toList`입니다.
타입 시그니처는 `toList :: Map k a -> [(k, a)]`입니다.
`Map k v`의 `data` 선언에 타입 제약이 있었다면 `toList`의 타입은 키의 순서 비교를 전혀 하지 않더라도 `toList :: (Ord k) => Map k a -> [(k, a)]`이어야 합니다.

말이 되는 것처럼 보여도 `data` 선언에 타입 제약을 넣지 마세요. 어차피 함수의 타입 선언에도 같은 제약을 써야 하니까요.

3차원 벡터 타입을 구현하고 몇 가지 연산을 추가해 봅시다.
벡터에는 대개 수가 들어가지만 여러 수 타입을 지원하고 싶으므로 매개변수가 있는 타입을 쓰겠습니다.

```{.haskell:hs}
data Vector a = Vector a a a deriving (Show)

vplus :: (Num t) => Vector t -> Vector t -> Vector t
(Vector i j k) `vplus` (Vector l m n) = Vector (i+l) (j+m) (k+n)

vectMult :: (Num t) => Vector t -> t -> Vector t
(Vector i j k) `vectMult` m = Vector (i*m) (j*m) (k*m)

scalarMult :: (Num t) => Vector t -> Vector t -> t
(Vector i j k) `scalarMult` (Vector l m n) = i*l + j*m + k*n
```

`vplus`는 두 벡터를 더합니다.
두 벡터를 더할 때는 서로 대응하는 성분끼리 더하면 됩니다.
`scalarMult`는 두 벡터의 내적을 계산하고, `vectMult`는 벡터에 스칼라를 곱합니다.
`Vector a`의 `a`가 `Num`의 인스턴스라면 `Vector Int`, `Vector Integer`, `Vector Float` 등 어떤 타입이든 이 함수들을 사용할 수 있습니다.
함수의 타입 선언을 보면, 연산에 쓰는 벡터끼리는 타입이 같아야 하고 스칼라도 벡터 성분과 같은 타입이어야 한다는 것을 알 수 있습니다.
`data` 선언에는 `Num` 제약을 달지 않았습니다. 달더라도 함수마다 다시 써야 하기 때문입니다.

다시 한번 강조하지만, 타입 생성자와 값 생성자를 구분하는 것이 중요합니다.
자료형을 선언할 때 `=` 앞에 오는 것은 타입 생성자이고, 뒤에 오는 것들은 값 생성자입니다. 값 생성자가 여러 개면 `|`로 구분합니다.
함수 타입에 `Vector t t t -> Vector t t t -> t`라고 쓰면 틀립니다. 타입 선언에는 타입을 써야 하는데, 벡터의 **타입** 생성자는 인자를 하나만 받고, 인자를 세 개 받는 것은 값 생성자이기 때문입니다.
이제 벡터를 가지고 놀아 봅시다.

```{.haskell:hs}
ghci> Vector 3 5 8 `vplus` Vector 9 2 8
Vector 12 7 16
ghci> Vector 3 5 8 `vplus` Vector 9 2 8 `vplus` Vector 0 2 3
Vector 12 9 19
ghci> Vector 3 9 7 `vectMult` 10
Vector 30 90 70
ghci> Vector 4 9 5 `scalarMult` Vector 9.0 2.0 4.0
74.0
ghci> Vector 2 9 3 `vectMult` (Vector 4 9 5 `scalarMult` Vector 9 2 4)
Vector 148 666 222
```

## 자동으로 유도하는 인스턴스(derived instances) {#derived-instances}

![고브](assets/images/making-our-own-types-and-typeclasses/gob.png){.right width=112 height=350}

[타입 클래스 기초](types-and-typeclasses.html#typeclasses-101)에서 타입 클래스의 기본을 설명했습니다.
타입 클래스는 어떤 동작을 정의하는 일종의 인터페이스라고 했습니다.
어떤 타입이 그 동작을 지원한다면 그 타입 클래스의 **인스턴스**로 만들 수 있습니다.
예를 들어 `Eq`는 서로 같은지 판별할 수 있는 값의 동작을 정의하고, `Int`는 `Eq` 타입 클래스의 인스턴스입니다.
정수끼리는 같은지 판별할 수 있기 때문에 `Int`가 `Eq`에 속하는 것이죠.
실제로 유용한 것은 `Eq`의 인터페이스를 이루는 함수인 `==`와 `/=`입니다.
어떤 타입이 `Eq`에 속하면 그 타입의 값에 `==`를 쓸 수 있습니다.
그래서 `4 == 4`, `"foo" /= "bar"` 같은 식이 타입 검사를 통과합니다.

또 타입 클래스를 Java, Python, C++ 등의 클래스와 혼동해서 헷갈려 하는 사람이 많다고 했습니다.
그 언어에서 클래스는 상태를 담고 동작을 수행하는 객체를 만드는 설계도입니다.
타입 클래스는 그보다는 인터페이스에 가깝습니다.
타입 클래스로 데이터를 만들지는 않습니다.
먼저 자료형을 만들고, 그 타입이 어떤 동작을 할 수 있는지를 생각합니다.
값끼리 같은지 판별할 수 있다면 `Eq` 타입 클래스의 인스턴스로 만듭니다.
값을 순서대로 정렬할 수 있다면 `Ord` 타입 클래스의 인스턴스로 만듭니다.

다음 절에서는 타입 클래스가 정의한 함수들을 직접 구현해서 타입을 그 타입 클래스의 인스턴스로 만드는 방법을 알아보겠습니다.
우선 하스켈에서 `Eq`, `Ord`, `Enum`, `Bounded`, `Show`, `Read`의 인스턴스를 자동으로 만드는 방법을 살펴봅시다.
자료형을 만들 때 `deriving` 키워드를 쓰면 하스켈이 해당 타입 클래스에 필요한 동작을 자동으로 유도해 줍니다.

다음 자료형을 살펴봅시다.

```{.haskell:hs}
data Person = Person { firstName :: String
                     , lastName :: String
                     , age :: Int
                     }
```

사람을 나타내는 타입입니다.
이름과 성, 나이가 모두 같은 두 사람은 없다고 가정해 봅시다.
그렇다면 사람 두 명의 레코드가 주어졌을 때, 두 레코드가 같은 사람을 가리키는지 알아볼 수 있지 않을까요?
물론입니다.
두 값을 비교해 같은지 확인하면 되겠죠.
따라서 이 타입을 `Eq` 타입 클래스의 인스턴스로 만드는 것이 자연스럽습니다.
인스턴스를 자동으로 유도해 봅시다.

```{.haskell:hs}
data Person = Person { firstName :: String
                     , lastName :: String
                     , age :: Int
                     } deriving (Eq)
```

어떤 타입의 `Eq` 인스턴스를 유도한 뒤 그 타입의 두 값을 `==`나 `/=`로 비교하면, 하스켈은 먼저 값 생성자가 같은지 확인합니다. 여기서는 생성자가 하나뿐이죠. 그런 다음 서로 대응하는 필드들을 `==`로 비교해 안에 든 데이터가 전부 같은지 확인합니다.
한 가지 조건이 있습니다. 모든 필드의 타입 또한 `Eq`의 인스턴스여야 합니다.
여기서는 `String`과 `Int`가 모두 해당하므로 문제없습니다.
우리의 `Eq` 인스턴스를 시험해 봅시다.

```{.haskell:hs}
ghci> let mikeD = Person {firstName = "Michael", lastName = "Diamond", age = 43}
ghci> let adRock = Person {firstName = "Adam", lastName = "Horovitz", age = 41}
ghci> let mca = Person {firstName = "Adam", lastName = "Yauch", age = 44}
ghci> mca == adRock
False
ghci> mikeD == adRock
False
ghci> mikeD == mikeD
True
ghci> mikeD == Person {firstName = "Michael", lastName = "Diamond", age = 43}
True
```

이제 `Person`은 `Eq`의 인스턴스이므로, `elem`처럼 타입 시그니처에 `Eq a`라는 제약이 있는 함수의 `a`에 `Person`을 쓸 수 있습니다.

```{.haskell:hs}
ghci> let beastieBoys = [mca, adRock, mikeD]
ghci> mikeD `elem` beastieBoys
True
```

`Show`는 값을 문자열로 바꿀 수 있는 타입을, `Read`는 문자열에서 값을 읽어 낼 수 있는 타입을 위한 타입 클래스입니다.
`Eq`와 마찬가지로, 값 생성자에 필드가 있는 타입의 인스턴스를 유도하려면 각 필드의 타입도 해당 타입 클래스인 `Show`나 `Read`의 인스턴스여야 합니다.
`Person`도 `Show`와 `Read`의 인스턴스로 만들어 봅시다.

```{.haskell:hs}
data Person = Person { firstName :: String
                     , lastName :: String
                     , age :: Int
                     } deriving (Eq, Show, Read)
```

이제 터미널에 사람 값을 출력할 수 있습니다.

```{.haskell:hs}
ghci> let mikeD = Person {firstName = "Michael", lastName = "Diamond", age = 43}
ghci> mikeD
Person {firstName = "Michael", lastName = "Diamond", age = 43}
ghci> "mikeD is: " ++ show mikeD
"mikeD is: Person {firstName = \"Michael\", lastName = \"Diamond\", age = 43}"
```

`Person`을 `Show`의 인스턴스로 만들기 전에 터미널에 출력하려고 했다면, 하스켈은 사람 값을 문자열로 표현할 방법을 모른다고 불평했을 겁니다.
하지만 이제는 `Show` 인스턴스를 유도했으므로 그 방법을 압니다.

`Read`는 거의 `Show`의 역방향에 해당하는 타입 클래스입니다.
`Show`는 우리 타입의 값을 문자열로 바꾸고, `Read`는 문자열을 우리 타입의 값으로 바꿉니다.
다만 `read`를 사용할 때는 원하는 결과의 타입을 하스켈에 알려 주기 위해 명시적으로 타입을 표기해야 할 수 있다는 점을 기억하세요.
원하는 결과 타입을 명시하지 않으면 하스켈은 어느 타입으로 읽어야 할지 알 수 없습니다.

```{.haskell:hs}
ghci> read "Person {firstName =\"Michael\", lastName =\"Diamond\", age = 43}" :: Person
Person {firstName = "Michael", lastName = "Diamond", age = 43}
```

나중에 `read`의 결과를 사용하는 문맥에서 하스켈이 `Person`으로 읽어야 함을 추론할 수 있다면 타입을 명시하지 않아도 됩니다.

```{.haskell:hs}
ghci> read "Person {firstName =\"Michael\", lastName =\"Diamond\", age = 43}" == mikeD
True
```

매개변수가 있는 타입도 읽을 수 있지만 타입 매개변수에는 구체적인 타입을 넣어야 합니다.
따라서 `read "Just 't'" :: Maybe a`는 안 되지만, `read "Just 't'" :: Maybe Char`는 됩니다.

값의 순서를 비교할 수 있는 타입을 위한 `Ord` 타입 클래스의 인스턴스도 유도할 수 있습니다.
같은 타입의 두 값이 서로 다른 생성자로 만들어졌다면, 선언에서 앞에 나온 생성자로 만든 값을 더 작다고 봅니다.
예를 들어 `Bool` 타입은 `False` 또는 `True` 값을 가질 수 있습니다.
비교할 때 어떻게 동작하는지 알아보기 위해 다음과 같이 구현되었다고 생각해 봅시다.

```{.haskell:hs}
data Bool = False | True deriving (Ord)
```

값 생성자 `False`가 먼저 나오고 `True`가 그 뒤에 나오므로 `True`가 `False`보다 큽니다.

```{.haskell:hs}
ghci> True `compare` False
GT
ghci> True > False
True
ghci> True < False
False
```

`Maybe a`에서는 값 생성자 `Nothing`이 `Just`보다 먼저 나오므로, `Nothing`은 `Just something`보다 항상 작습니다. `something`이 어마어마하게 작은 음수여도 마찬가지입니다.
하지만 `Just`끼리 비교하면 안에 들어 있는 값을 비교합니다.

```{.haskell:hs}
ghci> Nothing < Just 100
True
ghci> Nothing > Just (-49999)
False
ghci> Just 3 `compare` Just 2
GT
ghci> Just 100 > Just 50
True
```

다만 `Just (*3) > Just (*2)` 같은 비교는 할 수 없습니다. `(*3)`과 `(*2)`는 함수이고 함수는 `Ord`의 인스턴스가 아니기 때문입니다.

대수적 자료형으로 열거형을 쉽게 만들 수 있습니다. 이때 `Enum`과 `Bounded` 타입 클래스가 도움이 됩니다.
다음 자료형을 살펴봅시다.

```{.haskell:hs}
data Day = Monday | Tuesday | Wednesday | Thursday | Friday | Saturday | Sunday
```

모든 값 생성자가 인자를 받지 않는 0항 생성자, 즉 필드가 없는 생성자이므로 `Enum`의 인스턴스로 만들 수 있습니다.
`Enum` 타입 클래스는 앞뒤 값이 정해져 있는 타입을 위한 것입니다.
가능한 값 중 최솟값과 최댓값을 갖는 타입을 위한 `Bounded`의 인스턴스로도 만들 수 있습니다.
이왕 하는 김에 자동으로 유도할 수 있는 다른 타입 클래스의 인스턴스도 전부 만들어 보고 무엇을 할 수 있는지 살펴봅시다.

```{.haskell:hs}
data Day = Monday | Tuesday | Wednesday | Thursday | Friday | Saturday | Sunday
           deriving (Eq, Ord, Show, Read, Bounded, Enum)
```

`Show`와 `Read`의 인스턴스이므로 값을 문자열로 바꾸거나 문자열에서 값으로 읽을 수 있습니다.

```{.haskell:hs}
ghci> Wednesday
Wednesday
ghci> show Wednesday
"Wednesday"
ghci> read "Saturday" :: Day
Saturday
```

`Eq`와 `Ord`의 인스턴스이므로 요일이 같은지 확인하거나 순서를 비교할 수 있습니다.

```{.haskell:hs}
ghci> Saturday == Sunday
False
ghci> Saturday == Saturday
True
ghci> Saturday > Friday
True
ghci> Monday `compare` Wednesday
LT
```

또한 `Bounded`에 속하므로 가장 앞선 요일과 가장 뒤의 요일도 얻을 수 있습니다.

```{.haskell:hs}
ghci> minBound :: Day
Monday
ghci> maxBound :: Day
Sunday
```

`Enum`의 인스턴스이기도 합니다.
앞뒤 요일을 얻을 수 있고, 요일 범위를 리스트로 만들 수도 있습니다!

```{.haskell:hs}
ghci> succ Monday
Tuesday
ghci> pred Saturday
Friday
ghci> [Thursday .. Sunday]
[Thursday,Friday,Saturday,Sunday]
ghci> [minBound .. maxBound] :: [Day]
[Monday,Tuesday,Wednesday,Thursday,Friday,Saturday,Sunday]
```

꽤 멋지죠.

## 타입 별칭 {#type-synonyms}

앞서 타입을 쓸 때 `[Char]`와 `String`은 같은 타입이며 서로 바꿔 쓸 수 있다고 했습니다.
이는 **타입 별칭(type synonym)**으로 구현되어 있습니다.
타입 별칭 자체가 무언가를 하는 것은 아닙니다. 코드나 문서를 읽는 사람이 이해하기 쉽도록 타입에 다른 이름을 붙이는 것뿐입니다.
표준 라이브러리에서는 `String`을 `[Char]`의 별칭으로 다음처럼 정의합니다.

```{.haskell:hs}
type String = [Char]
```

![닭](assets/images/making-our-own-types-and-typeclasses/chicken.png){.left width=169 height=225}

여기서 `type` 키워드가 처음 나왔습니다.
이름이 조금 헷갈릴 수 있습니다. `data` 때와 달리 새 타입을 만드는 게 아니라 이미 있는 타입에 별칭을 붙이는 것이니까요.

문자열을 대문자로 변환하는 함수를 만들어 `toUpperString`이라고 부른다면, 타입을 `toUpperString :: [Char] -> [Char]` 또는 `toUpperString :: String -> String`으로 선언할 수 있습니다.
두 선언은 실질적으로 같지만 두 번째 것이 읽기 더 좋습니다.

`Data.Map` 모듈을 다룰 때 전화번호부를 먼저 연관 리스트로 표현한 다음 맵으로 변환했습니다.
이미 알아보았듯, 연관 리스트는 키와 값의 쌍을 담은 리스트입니다.
앞서 만들었던 전화번호부를 살펴봅시다.

```{.haskell:hs}
phoneBook :: [(String,String)]
phoneBook =
    [("amelia","555-2938")
    ,("freya","452-2928")
    ,("isabella","493-2928")
    ,("neil","205-2928")
    ,("roald","939-8282")
    ,("tenzing","853-2492")
    ]
```

`phoneBook`의 타입은 `[(String,String)]`입니다.
문자열을 문자열에 대응시키는 연관 리스트라는 건 알 수 있지만, 그 이상은 알기 어렵습니다.
타입 선언에서 좀 더 많은 정보를 전달할 수 있도록 타입 별칭을 만들어 봅시다.

```{.haskell:hs}
type PhoneBook = [(String,String)]
```

이제 전화번호부의 타입을 `phoneBook :: PhoneBook`이라고 선언할 수 있습니다.
이번에는 `String`에도 타입 별칭을 붙여 봅시다.

```{.haskell:hs}
type PhoneNumber = String
type Name = String
type PhoneBook = [(Name,PhoneNumber)]
```

하스켈 프로그래머들은 함수에서 문자열이 무엇을 나타내고 어떤 용도로 쓰이는지 더 잘 드러내려고 `String`에 별칭을 붙이곤 합니다.

이제 이름과 전화번호를 받아 그 조합이 전화번호부에 있는지 확인하는 함수를 만들 때, 훨씬 읽기 쉽고 의미가 분명한 타입 선언을 쓸 수 있습니다.

```{.haskell:hs}
inPhoneBook :: Name -> PhoneNumber -> PhoneBook -> Bool
inPhoneBook name pnumber pbook = (name,pnumber) `elem` pbook
```

타입 별칭을 사용하지 않았다면 이 함수의 타입은 `String -> String -> [(String,String)] -> Bool`이었을 겁니다.
이 경우에는 타입 별칭을 활용한 선언이 더 이해하기 쉽습니다.
그렇다고 너무 남용하지는 마세요.
기존 타입이 함수에서 무엇을 뜻하는지 드러내어 타입 선언 자체를 더 좋은 문서로 만들고 싶을 때, 또는 `[(String,String)]`처럼 꽤 긴 타입이 자주 나오면서 해당 함수들의 문맥에서 더 구체적인 무언가를 나타낼 때 타입 별칭을 도입합니다.

타입 별칭도 매개변수를 받을 수 있습니다.
연관 리스트를 나타내되 키와 값에 어떤 타입이든 쓸 수 있도록 일반성을 유지하고 싶다면 다음처럼 하면 됩니다.

```{.haskell:hs}
type AssocList k v = [(k,v)]
```

이제 연관 리스트에서 키로 값을 찾는 함수의 타입을 `(Eq k) => k -> AssocList k v -> Maybe v`라고 쓸 수 있습니다.
`AssocList`는 타입 두 개를 받아 `AssocList Int String` 같은 구체 타입을 만드는 타입 별칭입니다.

::: {.hintbox}
**폰지의 한마디:** 에이!
내가 *구체 타입*이라고 하면 `Map Int String`처럼 타입 인자를 전부 채운 타입을 말하는 거야. 다형 함수라면 `[a]`나 `(Ord a) => Maybe a` 같은 것도 그렇지.
나랑 친구들이 가끔 `Maybe`를 타입이라고 하긴 하는데, 진짜 그 뜻은 아니야. `Maybe`가 타입 생성자라는 건 다 알잖아.
`Maybe String`처럼 `Maybe`에 타입을 하나 더 적용해야 구체 타입이 되지.
있잖아, 값이 가질 수 있는 타입은 구체 타입뿐이야!
그러니까 결론은, 인생은 과감하게 살고 사랑은 온 힘을 다해 하고, 네 빗은 아무에게도 빌려주지 말라는 거야!
:::

함수를 부분 적용해 새 함수를 얻듯이, 타입 매개변수의 일부만 적용해 새 타입 생성자를 얻을 수도 있습니다.
함수를 호출할 때 인자를 덜 주면 새 함수가 돌아오는 것처럼, 타입 생성자에 타입 인자를 덜 주면 부분 적용된 타입 생성자를 얻습니다.
정수를 무언가에 대응시키는 `Data.Map`의 맵을 나타내는 타입이 필요하다면 다음처럼 쓸 수 있습니다.

```{.haskell:hs}
type IntMap v = Map Int v
```

아니면 이렇게 써도 됩니다.

```{.haskell:hs}
type IntMap = Map Int
```

어느 쪽이든 `IntMap` 타입 생성자는 인자를 하나 받습니다. 그 인자는 정수 키가 가리키는 값의 타입입니다.

::: {.hintbox}
**참, 한 가지 더.**
직접 구현해 보려면 아마 `Data.Map`을 한정 임포트해야 할 겁니다.
한정 임포트를 하면 타입 생성자 앞에도 모듈 이름을 붙여야 합니다.
따라서 `type IntMap = Map.Map Int`라고 씁니다.
:::

타입 생성자와 값 생성자의 차이를 확실히 이해해 두세요.
`IntMap`이나 `AssocList`라는 타입 별칭을 만들었다고 해서 `AssocList [(1,2),(4,5),(7,9)]`처럼 쓸 수 있는 것은 아닙니다.
타입을 다른 이름으로 부를 수 있게 되었다는 뜻일 뿐입니다.
`[(1,2),(3,5),(8,9)] :: AssocList Int Int`라고 쓸 수는 있습니다. 안의 수는 `Int`가 되지만, 이 리스트는 여전히 정수 쌍을 담은 여느 리스트처럼 사용할 수 있습니다.
타입 별칭과 여타 타입은 하스켈 코드에서 타입이 오는 부분에만 쓸 수 있습니다.
새 타입을 정의하는 `data`나 `type` 선언, 또는 `::` 뒤가 그런 곳입니다.
`::`는 타입 선언이나 타입 표기에 나옵니다.

두 타입을 매개변수로 받는 또 다른 멋진 자료형으로 `Either a b`가 있습니다.
대략 다음과 같이 정의됩니다.

```{.haskell:hs}
data Either a b = Left a | Right b deriving (Eq, Ord, Read, Show)
```

값 생성자가 두 개 있습니다.
`Left`로 만들면 안의 값은 `a` 타입이고, `Right`로 만들면 `b` 타입입니다.
따라서 이 타입으로 서로 다른 두 타입 중 하나의 값을 감쌀 수 있습니다.
`Either a b` 값을 받으면 보통 `Left`와 `Right` 모두에 대해 패턴 매칭하고, 어느 쪽인지에 따라 다른 일을 합니다.

```{.haskell:hs}
ghci> Right 20
Right 20
ghci> Left "w00t"
Left "w00t"
ghci> :t Right 'a'
Right 'a' :: Either a Char
ghci> :t Left True
Left True :: Either Bool b
```

지금까지 `Maybe a`는 주로 성공할 수도 실패할 수도 있는 계산의 결과를 나타내는 데 썼습니다.
하지만 `Nothing`은 실패했다는 사실 외에는 별다른 정보를 주지 않으므로, `Maybe a`로는 부족할 때도 있습니다.
실패 원인이 한 가지뿐이거나 어떻게 왜 실패했는지에 관심이 없다면 괜찮습니다.
`Data.Map`에서 조회에 실패하는 경우는 찾는 키가 맵에 없을 때뿐이므로 무엇이 잘못되었는지 바로 알 수 있습니다.
반면 함수가 어떻게 또는 왜 실패했는지 알고 싶다면 보통 결과 타입으로 `Either a b`를 씁니다. `a`는 실패에 관한 정보를 주는 타입이고 `b`는 성공한 계산의 결과 타입입니다.
그래서 오류는 값 생성자 `Left`로, 성공 결과는 `Right`로 나타냅니다.

예를 들어, 어떤 고등학교에는 학생들이 건즈 앤 로지스 포스터를 넣어 둘 사물함이 있습니다.
사물함마다 비밀번호가 있습니다.
학생이 새 사물함을 쓰고 싶으면 담당자에게 원하는 사물함 번호를 말하고 비밀번호를 받습니다.
하지만 다른 사람이 이미 쓰고 있다면 담당자는 비밀번호를 알려 줄 수 없고, 학생은 다른 사물함을 골라야 합니다.
사물함을 표현하는 데 `Data.Map`의 맵을 쓰겠습니다.
사물함 번호를 사용 중인지 여부와 비밀번호로 이루어진 쌍에 대응시키는 맵입니다.

```{.haskell:hs}
import qualified Data.Map as Map

data LockerState = Taken | Free deriving (Show, Eq)

type Code = String

type LockerMap = Map.Map Int (LockerState, Code)
```

간단하죠.
사물함이 사용 중인지 비어 있는지 나타내는 새 자료형과, 비밀번호를 나타내는 타입 별칭을 만들었습니다.
정수에서 사물함 상태와 비밀번호의 쌍으로 대응시키는 타입에도 별칭을 붙였습니다.
이제 사물함 맵에서 비밀번호를 찾는 함수를 만들겠습니다.
결과는 `Either String Code`로 표현하겠습니다. 사물함이 이미 사용 중이어서 비밀번호를 알려 줄 수 없거나, 그 번호의 사물함이 아예 없을 수도 있기 때문입니다.
조회에 실패하면 무슨 일이 있었는지 `String`으로 설명하겠습니다.

```{.haskell:hs}
lockerLookup :: Int -> LockerMap -> Either String Code
lockerLookup lockerNumber map =
    case Map.lookup lockerNumber map of
        Nothing -> Left $ "Locker number " ++ show lockerNumber ++ " doesn't exist!"
        Just (state, code) -> if state /= Taken
                                then Right code
                                else Left $ "Locker " ++ show lockerNumber ++ " is already taken!"
```

맵에서 평소처럼 조회합니다.
결과가 `Nothing`이면 그 번호의 사물함이 없다는 설명을 `Left`에 담아 돌려줍니다(`Left String` 형태).
사물함을 찾았다면 이미 사용 중인지 한 번 더 확인합니다.
사용 중이라면 이미 사용 중이라는 설명을 `Left`로 돌려줍니다.
비어 있다면 올바른 비밀번호를 `Right`에 담아 학생에게 줍니다(`Right Code` 형태).
실제로는 `Right String` 형태이지만, 타입 선언만 읽어도 그 문자열이 무엇인지 알 수 있도록 `Code`라는 별칭을 붙였습니다.
맵의 예는 다음과 같습니다.

```{.haskell:hs}
lockers :: LockerMap
lockers = Map.fromList
    [(100,(Taken,"ZD39I"))
    ,(101,(Free,"JAH3I"))
    ,(103,(Free,"IQSA9"))
    ,(105,(Free,"QOTSA"))
    ,(109,(Taken,"893JJ"))
    ,(110,(Taken,"99292"))
    ]
```

이제 사물함 비밀번호를 몇 개 조회해 봅시다.

```{.haskell:hs}
ghci> lockerLookup 101 lockers
Right "JAH3I"
ghci> lockerLookup 100 lockers
Left "Locker 100 is already taken!"
ghci> lockerLookup 102 lockers
Left "Locker number 102 doesn't exist!"
ghci> lockerLookup 110 lockers
Left "Locker 110 is already taken!"
ghci> lockerLookup 105 lockers
Right "QOTSA"
```

결과를 `Maybe a`로 표현할 수도 있었지만, 그렇게 하면 왜 비밀번호를 받을 수 없었는지는 알 수 없었을 겁니다.
지금은 결과 타입에 실패에 관한 정보도 담겨 있습니다.

## 재귀적 자료구조 {#recursive-data-structures}

![폰즈](assets/images/making-our-own-types-and-typeclasses/thefonz.png){.right width=168 height=301}

앞서 보았듯 대수적 자료형의 생성자는 필드를 여럿 가질 수도, 하나도 갖지 않을 수도 있고, 각 필드는 어떤 구체 타입에 속해야 합니다.
그렇다면 생성자의 필드가 지금 정의하는 바로 그 타입에 속하게 할 수도 있습니다!
이를 이용하면 한 값 안에 같은 타입의 값이 들어 있고 그 안에 다시 같은 타입의 값이 들어가는 식으로 이어지는 재귀적 자료형을 만들 수 있습니다.

리스트 `[5]`를 생각해 봅시다.
이것은 `5:[]`를 간단히 적는 문법일 뿐입니다.
`:`의 왼쪽에는 값이, 오른쪽에는 리스트가 옵니다.
이 경우 오른쪽 리스트는 비어 있습니다.
그럼 리스트 `[4,5]`는 어떨까요?
축약을 풀면 `4:(5:[])`가 됩니다.
첫 번째 `:`를 보면 왼쪽에 원소가 있고 오른쪽에 리스트 `5:[]`가 있습니다.
`3:(4:(5:6:[]))`도 마찬가지입니다. 그대로 쓰거나, `:`가 오른쪽 결합이므로 `3:4:5:6:[]`로 쓰거나, `[3,4,5,6]`으로 쓸 수 있습니다.

결국 리스트는 빈 리스트이거나, 원소 하나를 다른 리스트와 `:`로 연결한 것이라고 할 수 있습니다. 그 다른 리스트는 비어 있을 수도, 아닐 수도 있습니다.

그럼 대수적 자료형으로 우리만의 리스트를 구현해 봅시다!

```{.haskell:hs}
data List a = Empty | Cons a (List a) deriving (Show, Read, Eq, Ord)
```

앞에서 글로 설명한 리스트 정의와 똑같이 읽힙니다.
빈 리스트이거나, 어떤 값을 담은 머리와 또 하나의 리스트가 결합된 것입니다.
헷갈린다면 레코드 문법으로 보는 편이 더 쉬울 수 있습니다.

```{.haskell:hs}
data List a = Empty | Cons { listHead :: a, listTail :: List a} deriving (Show, Read, Eq, Ord)
```

여기서 `Cons` 생성자가 낯설 수도 있겠습니다.
*cons*는 `:`를 부르는 또 다른 이름입니다.
리스트에서 `:`는 값 하나와 또 하나의 리스트를 받아 리스트를 돌려주는 생성자입니다.
이제 우리의 새 리스트 타입을 써 볼 수 있습니다!
바꿔 말하면 필드가 두 개입니다.
한 필드의 타입은 `a`이고 다른 필드의 타입은 `[a]`입니다.

```{.haskell:hs}
ghci> Empty
Empty
ghci> 5 `Cons` Empty
Cons 5 Empty
ghci> 4 `Cons` (5 `Cons` Empty)
Cons 4 (Cons 5 Empty)
ghci> 3 `Cons` (4 `Cons` (5 `Cons` Empty))
Cons 3 (Cons 4 (Cons 5 Empty))
```

`Cons`와 `:`가 어떻게 닮았는지 볼 수 있도록 `Cons` 생성자를 중위로 썼습니다.
`Empty`는 `[]`에, ``4 `Cons` (5 `Cons` Empty)``는 `4:(5:[])`에 해당합니다.

함수 이름을 특수 문자로만 만들면 기본적으로 중위 연산자가 됩니다.
생성자도 자료형의 값을 돌려주는 함수이므로 똑같이 할 수 있습니다.
다음을 보세요.

```{.haskell:hs}
infixr 5 :-:
data List a = Empty | a :-: (List a) deriving (Show, Read, Eq, Ord)
```

먼저 연산자의 결합 정보를 선언하는 새로운 문법이 보입니다.
함수를 연산자로 정의할 때 이 문법으로 결합 정보를 지정할 수 있지만, 꼭 지정해야 하는 것은 아닙니다.
결합 정보는 연산자가 얼마나 우선해서 묶이는지와 왼쪽 또는 오른쪽 중 어느 방향으로 결합하는지를 나타냅니다.
예를 들어 `*`는 `infixl 7`이고 `+`는 `infixl 6`입니다.
둘 다 왼쪽 결합이라 `4 * 3 * 2`는 `(4 * 3) * 2`입니다. 하지만 `*`의 우선순위가 `+`보다 높아서 `5 * 4 + 3`은 `(5 * 4) + 3`과 같습니다.

그 외에는 `Cons a (List a)` 대신 `a :-: (List a)`라고 썼을 뿐입니다.
이제 우리 리스트 타입의 값을 이렇게 쓸 수 있습니다.

```{.haskell:hs}
ghci> 3 :-: 4 :-: 5 :-: Empty
(:-:) 3 ((:-:) 4 ((:-:) 5 Empty))
ghci> let a = 3 :-: 4 :-: 5 :-: Empty
ghci> 100 :-: a
(:-:) 100 ((:-:) 3 ((:-:) 4 ((:-:) 5 Empty)))
```

우리 타입의 `Show` 인스턴스를 유도하면, 하스켈은 생성자를 전위 함수처럼 표시하므로 연산자에 괄호가 붙습니다. `4 + 3`이 `(+) 4 3`과 같다는 것을 떠올려 보세요.

우리 리스트 두 개를 이어 붙이는 함수를 만들어 봅시다.
일반 리스트의 `++`는 이렇게 정의됩니다.

```{.haskell:hs}
infixr 5  ++
(++) :: [a] -> [a] -> [a]
[]     ++ ys = ys
(x:xs) ++ ys = x : (xs ++ ys)
```

이 정의를 그대로 빌려 우리 리스트에 맞게 바꾸겠습니다.
함수 이름은 `.++`로 하겠습니다.

```{.haskell:hs}
infixr 5  .++
(.++) :: List a -> List a -> List a
Empty .++ ys = ys
(x :-: xs) .++ ys = x :-: (xs .++ ys)
```

잘 동작하는지 볼까요?

```{.haskell:hs}
ghci> let a = 3 :-: 4 :-: 5 :-: Empty
ghci> let b = 6 :-: 7 :-: Empty
ghci> a .++ b
(:-:) 3 ((:-:) 4 ((:-:) 5 ((:-:) 6 ((:-:) 7 Empty))))
```

좋습니다.
원한다면 일반 리스트에 쓰는 함수를 전부 우리 리스트 타입에도 구현할 수 있습니다.

`(x :-: xs)`에 대해 패턴 매칭한 것에 주목하세요.
패턴 매칭은 사실 생성자를 기준으로 하기 때문에 가능합니다.
`:-:`는 우리 리스트 타입의 생성자라서 패턴으로 쓸 수 있고, 내장 리스트 타입의 생성자인 `:`도 패턴으로 쓸 수 있습니다.
`[]`도 마찬가지입니다.
패턴 매칭은 기본적으로 생성자를 대상으로 하므로 이런 생성자나 일반적인 전위 생성자를 쓸 수 있습니다. `8`이나 `'a'`처럼 수와 문자 타입의 생성자에 해당한다고 볼 수 있는 리터럴도 패턴으로 쓸 수 있습니다.

![이진 탐색 트리](assets/images/making-our-own-types-and-typeclasses/binarytree.png){.left width=323 height=225}

이제 **이진 탐색 트리**를 구현해 봅시다.
C 같은 언어에서 이진 탐색 트리를 다뤄 보지 않았다면 이렇게 생각하세요. 각 원소는 왼쪽과 오른쪽의 다른 원소를 하나씩 가리킵니다.
왼쪽 원소는 더 작고, 오른쪽 원소는 더 큽니다.
그 원소들 역시 두 원소를 가리킬 수 있습니다. 하나만 가리키거나 아무것도 가리키지 않아도 됩니다.
결국 각 원소에는 서브트리가 최대 두 개 있습니다.
이진 탐색 트리의 좋은 점은, 예를 들어 값이 5인 노드의 왼쪽 서브트리에는 5보다 작은 값만 있다는 것을 알 수 있다는 겁니다.
오른쪽 서브트리의 값은 모두 5보다 큽니다.
트리에 8이 있는지 찾으려면 5에서 시작해, 8이 5보다 크므로 오른쪽으로 갑니다.
이제 7에 도착했습니다. 8이 7보다 크므로 다시 오른쪽으로 갑니다.
세 노드만 살펴보고 찾았습니다!
일반 리스트나 한쪽으로 심하게 치우친 트리였다면 세 번이 아니라 일곱 번을 확인해야 8을 찾을 수 있었을 겁니다.

`Data.Set`과 `Data.Map`의 집합과 맵도 트리로 구현되어 있습니다. 다만 보통의 이진 탐색 트리 대신 균형을 유지하는 이진 탐색 트리를 사용합니다.
여기서는 일반적인 이진 탐색 트리만 구현하겠습니다.

트리는 빈 트리이거나, 값 하나와 트리 두 개를 담은 노드라고 정의합시다.
대수적 자료형으로 표현하기에 딱 알맞아 보이죠!

```{.haskell:hs}
data Tree a = EmptyTree | Node a (Tree a) (Tree a) deriving (Show, Read, Eq)
```

좋습니다.
트리를 손으로 구성하는 대신, 원소와 트리를 받아 그 원소를 트리에 넣는 함수를 만들겠습니다.
넣을 값을 루트 노드의 값과 비교해 더 작으면 왼쪽으로, 더 크면 오른쪽으로 갑니다.
빈 트리를 만날 때까지 이후의 노드에서도 같은 일을 반복합니다.
빈 트리에 도달하면 빈 트리 대신 삽입할 값을 담은 노드를 놓습니다.

C 같은 언어라면 트리 안의 포인터와 값을 수정해 구현할 겁니다.
하스켈에서는 기존 트리를 직접 수정할 수 없으므로 왼쪽이나 오른쪽으로 내려갈 때마다 변경 경로의 서브트리를 새로 구성합니다. 삽입 함수는 결국 새 트리 값을 반환합니다. 여기서는 포인터가 아니라 값을 다루기 때문입니다.
따라서 삽입 함수의 타입은 `a -> Tree a -> Tree a`와 비슷할 겁니다.
원소 하나와 트리 하나를 받아 그 원소가 들어 있는 새 트리를 돌려줍니다.
비효율적으로 보일 수 있지만, 바뀌지 않는 서브트리는 재사용할 수 있고 지연 평가 덕분에 새 트리 전체를 즉시 계산할 필요도 없습니다.

그래서 함수 두 개를 준비했습니다.
하나는 노드가 하나뿐인 트리를 만드는 보조 함수이고, 다른 하나는 트리에 원소를 삽입하는 함수입니다.

```{.haskell:hs}
singleton :: a -> Tree a
singleton x = Node x EmptyTree EmptyTree

treeInsert :: (Ord a) => a -> Tree a -> Tree a
treeInsert x EmptyTree = singleton x
treeInsert x (Node a left right)
    | x == a = Node x left right
    | x < a  = Node a (treeInsert x left) right
    | x > a  = Node a left (treeInsert x right)
```

`singleton`은 값 하나와 비어 있는 두 서브트리를 가진 노드를 간단히 만드는 함수입니다.
삽입 함수의 첫 번째 패턴은 재귀를 끝내는 경우입니다.
빈 서브트리에 도착했다면 삽입할 자리를 찾은 것입니다. 빈 트리 대신 그 원소만 담은 트리를 놓습니다.
비어 있지 않은 트리에 삽입할 때는 몇 가지를 확인해야 합니다.
먼저 삽입할 원소가 루트의 원소와 같으면 동일한 트리를 돌려줍니다.
더 작으면 루트 값과 오른쪽 서브트리는 그대로 두고, 왼쪽 서브트리만 원소를 삽입한 결과로 바꾼 트리를 돌려줍니다.
삽입할 원소가 루트의 원소보다 크면 방향만 반대로 해서 같은 일을 합니다.

다음으로 어떤 원소가 트리에 있는지 검사하는 함수를 만들겠습니다.
먼저 재귀를 끝내는 경우를 정합시다.
빈 트리에서 원소를 찾는다면, 분명히 거기에 없습니다.
좋습니다.
리스트에서 원소를 찾을 때의 기저 사례와 같다는 점에 주목하세요.
빈 리스트에서 원소를 찾으면 없으니까요.
아무튼 빈 트리가 아니라면 몇 가지를 확인합니다.
루트 노드에 찾던 원소가 있다면 성공입니다!
그렇지 않으면 어떻게 할까요?
왼쪽 서브트리의 모든 원소가 루트보다 작다는 사실을 활용할 수 있습니다.
찾는 원소가 루트보다 작으면 왼쪽 서브트리에 있는지 확인합니다.
더 크면 오른쪽 서브트리에 있는지 확인합니다.

```{.haskell:hs}
treeElem :: (Ord a) => a -> Tree a -> Bool
treeElem x EmptyTree = False
treeElem x (Node a left right)
    | x == a = True
    | x < a  = treeElem x left
    | x > a  = treeElem x right
```

바로 앞 문단의 설명을 코드로 옮긴 것이 전부입니다.
이제 트리를 가지고 놀아 봅시다!
직접 트리를 구성할 수도 있지만, 폴드를 써서 리스트에서 트리를 만들어 보겠습니다.
리스트의 원소를 하나씩 훑어 어떤 값을 돌려주는 일이라면 거의 무엇이든 폴드로 구현할 수 있다는 것을 기억하세요!
빈 트리에서 시작해 리스트를 오른쪽부터 훑으며, 누산기에 담긴 트리에 원소를 하나씩 삽입하겠습니다.

```{.haskell:hs}
ghci> let nums = [8,6,4,1,7,3,5]
ghci> let numsTree = foldr treeInsert EmptyTree nums
ghci> numsTree
Node 5 (Node 3 (Node 1 EmptyTree EmptyTree) (Node 4 EmptyTree EmptyTree)) (Node 7 (Node 6 EmptyTree EmptyTree) (Node 8 EmptyTree EmptyTree))
```

이 `foldr`에서 `treeInsert`는 리스트 원소와 트리를 받아 새 트리를 만드는 폴드에 사용하는 함수이고, `EmptyTree`는 누산기의 초깃값입니다.
그리고 `nums`는 폴드의 대상인 리스트입니다.

트리를 콘솔에 출력하면 그다지 읽기 쉽지는 않지만, 들여다보면 구조를 파악할 수 있습니다.
루트 노드가 5이고 서브트리가 두 개 있으며, 하나는 루트가 3이고 다른 하나는 루트가 7이라는 식입니다.

```{.haskell:hs}
ghci> 8 `treeElem` numsTree
True
ghci> 100 `treeElem` numsTree
False
ghci> 1 `treeElem` numsTree
True
ghci> 10 `treeElem` numsTree
False
```

원소가 트리에 있는지 검사하는 함수도 잘 동작합니다.
멋지죠.

이처럼 대수적 자료형은 하스켈에서 무척 유용하고 강력한 개념입니다.
불리언 값과 요일 열거형부터 이진 탐색 트리까지, 그 밖에도 얼마든지 만들 수 있습니다!

## 타입 클래스 한 걸음 더 {#typeclasses-102}

![새의 지저귐](assets/images/making-our-own-types-and-typeclasses/trafficlight.png){.right width=175 height=480}

지금까지 하스켈의 표준 타입 클래스 몇 가지와 각 클래스에 속하는 타입들을 알아봤습니다.
하스켈에 인스턴스를 자동으로 유도해 달라고 해서 우리 타입을 표준 타입 클래스의 인스턴스로 만드는 방법도 배웠습니다.
이번 절에서는 타입 클래스를 직접 만들고, 우리 타입을 그 클래스의 인스턴스로 손수 정의하는 방법을 배웁니다.

짧게 복습해 보면, 타입 클래스는 인터페이스와 비슷합니다.
타입 클래스는 동등성 비교, 순서 비교, 열거와 같은 동작을 정의합니다. 그런 동작을 할 수 있는 타입을 해당 클래스의 인스턴스로 만듭니다.
타입 클래스의 동작을 정하려면 함수를 정의하거나, 타입 선언만 적어 두고 나중에 직접 구현하면 됩니다.
어떤 타입이 타입 클래스의 인스턴스라고 할 때는 그 타입을 가지고 클래스가 정의한 함수들을 쓸 수 있다는 뜻입니다.

타입 클래스는 Java나 Python의 클래스와 거의 관계가 없습니다.
이 지점에서 많은 사람이 헷갈려 합니다. 지금만큼은 명령형 언어의 클래스에 관해 아는 것을 모두 잊어 주세요.

예를 들어 `Eq`는 같은지 비교할 수 있는 값을 위한 타입 클래스입니다.
함수 `==`와 `/=`를 정의합니다.
가령 `Car`라는 타입이 있고 `==`로 차 두 대가 같은지 비교하는 것이 의미 있다면, `Car`를 `Eq`의 인스턴스로 만드는 것도 자연스럽습니다.

표준 프렐류드에서 `Eq` 클래스는 다음처럼 정의됩니다.

```{.haskell:hs}
class Eq a where
    (==) :: a -> a -> Bool
    (/=) :: a -> a -> Bool
    x == y = not (x /= y)
    x /= y = not (x == y)
```

잠깐, 잠깐!
낯선 문법과 키워드가 나왔네요!
걱정 마세요. 곧 전부 이해할 수 있습니다.
우선 `class Eq a where`라고 쓰면 `Eq`라는 새 타입 클래스를 정의한다는 뜻입니다.
`a`는 타입 변수입니다. 뒤에서 `Eq`의 인스턴스로 만들 타입이 `a` 자리에 들어갑니다.
꼭 `a`일 필요도, 한 글자일 필요도 없습니다. 소문자로 시작하는 이름이면 됩니다.
그런 다음 함수들을 정의합니다.
함수 본문까지 반드시 구현할 필요는 없습니다. 함수의 타입만 선언해도 됩니다.

::: {.hintbox}
어떤 사람은 `class Eq equatable where`라고 쓴 뒤 `(==) :: equatable -> equatable -> Bool`처럼 타입을 선언하는 쪽이 더 이해하기 쉬울 수 있습니다.
:::

그런데 우리는 `Eq`의 함수 본문을 *실제로* 구현했습니다. 두 함수가 서로를 호출하는 상호 재귀로 정의했죠.
`Eq`에 속하는 두 값은 서로 다르지 않으면 같은 것이고, 서로 같지 않으면 다른 것이라고 정했습니다.
반드시 그렇게 할 필요는 없었지만, 왜 이렇게 하면 편리한지 곧 알게 됩니다.

::: {.hintbox}
가령 `class Eq a where` 안에서 `(==) :: a -> a -> Bool`이라고 타입을 선언했다면, 나중에 그 함수의 타입을 확인했을 때 `(Eq a) => a -> a -> Bool`로 나옵니다.
:::

그럼 클래스를 만들고 나서 무엇을 할 수 있을까요?
그 자체로는 사실 별로 할 일이 없습니다.
하지만 타입을 그 클래스의 인스턴스로 만들기 시작하면 쓸 만한 기능이 생깁니다.
다음 타입을 보세요.

```{.haskell:hs}
data TrafficLight = Red | Yellow | Green
```

신호등이 가질 수 있는 상태를 정의합니다.
클래스 인스턴스를 하나도 유도하지 않았다는 점에 주목하세요.
`Eq`나 `Show`의 인스턴스는 자동으로 유도할 수 있지만, 여기서는 직접 작성해 볼 것이기 때문입니다.
`Eq`의 인스턴스로 만드는 방법부터 보겠습니다.

```{.haskell:hs}
instance Eq TrafficLight where
    Red == Red = True
    Green == Green = True
    Yellow == Yellow = True
    _ == _ = False
```

`instance` 키워드를 사용했습니다.
즉, `class`는 새 타입 클래스를 정의할 때 쓰고, `instance`는 우리 타입을 타입 클래스의 인스턴스로 만들 때 씁니다.
`Eq`를 정의할 때 `class Eq a where`라고 썼고, `a` 자리에는 나중에 인스턴스로 만들 타입이 온다고 했습니다.
바로 여기서 그 모습을 볼 수 있습니다. 인스턴스를 만들면서 `instance Eq TrafficLight where`라고 썼으니까요.
`a`를 실제 타입으로 바꿔 넣었습니다.

`class` 선언에서 `==`는 `/=`를 써서, `/=`는 `==`를 써서 정의했으므로 인스턴스 선언에서는 둘 가운데 하나만 새로 정의해도 됩니다.
이를 타입 클래스의 최소 완전 정의라고 합니다. 우리 타입이 클래스의 약속대로 동작하려면 최소한 어떤 함수들을 구현해야 하는지 정한 것입니다.
`Eq`의 최소 완전 정의를 충족하려면 `==`와 `/=` 중 하나만 직접 정의하면 됩니다.
만약 `Eq`가 다음처럼 간단히 정의되어 있었다면,

```{.haskell:hs}
class Eq a where
    (==) :: a -> a -> Bool
    (/=) :: a -> a -> Bool
```

하스켈은 두 함수의 관계를 모르므로 어떤 타입을 `Eq`의 인스턴스로 만들 때 두 함수 모두를 구현해야 했을 겁니다.
이 경우 최소 완전 정의는 `==`와 `/=` 둘 다입니다.

여기서는 패턴 매칭으로 간단하게 `==`를 구현했습니다.
신호등 두 개가 서로 다른 경우의 수가 더 많으므로, 같은 경우만 명시하고 나머지는 한꺼번에 받는 패턴으로 두 값이 다르다고 처리했습니다.

`Show`의 인스턴스도 직접 만들어 봅시다.
`Show`의 최소 완전 정의를 만족하려면 값을 받아 문자열로 변환하는 `show` 함수만 구현하면 됩니다.

```{.haskell:hs}
instance Show TrafficLight where
    show Red = "Red light"
    show Yellow = "Yellow light"
    show Green = "Green light"
```

이번에도 패턴 매칭을 썼습니다.
어떻게 동작하는지 확인해 봅시다.

```{.haskell:hs}
ghci> Red == Red
True
ghci> Red == Yellow
False
ghci> Red `elem` [Red, Yellow, Green]
True
ghci> [Red, Yellow, Green]
[Red light,Yellow light,Green light]
```

좋습니다.
`Eq` 인스턴스를 그냥 유도했어도 똑같이 동작했을 겁니다. 여기서는 학습을 위해 직접 작성했습니다.
하지만 `Show` 인스턴스를 유도하면 값 생성자 이름을 그대로 문자열로 바꿀 뿐입니다.
신호등이 `"Red light"`처럼 표시되길 바란다면 인스턴스 선언을 손수 만들어야 합니다.

어떤 타입 클래스를 다른 타입 클래스의 하위 클래스로 만들 수도 있습니다.
`Num`의 `class` 선언은 조금 길지만, 첫 부분은 다음과 같습니다.

```{.haskell:hs}
class (Eq a) => Num a where
   ...
```

앞서 말했듯이 클래스 제약을 붙일 수 있는 곳은 많습니다.
이는 `class Num a where`라고 쓰되, 타입 `a`가 `Eq`의 인스턴스여야 한다고 덧붙인 것입니다.
요컨대 어떤 타입을 `Num`의 인스턴스로 만들기 전에 `Eq`의 인스턴스로 만들어야 한다는 뜻입니다.
어떤 타입을 수로 취급하기에 앞서 그 타입의 값끼리 같은지 판별할 수 있어야 한다고 보는 게 자연스럽죠.
하위 클래스를 만드는 방법은 이게 전부입니다. `class` 선언에 클래스 제약을 붙이는 거죠!
`class`나 `instance` 선언에서 함수 본문을 정의할 때 `a`가 `Eq`에 속한다고 가정할 수 있으므로, 그 타입의 값에 `==`를 쓸 수 있습니다.

그런데 `Maybe`나 리스트 타입을 타입 클래스의 인스턴스로 만들려면 어떻게 할까요?
가령 `TrafficLight`와 달리 `Maybe` 자체는 구체 타입이 아닙니다. `Char` 같은 타입 인자를 하나 받아 `Maybe Char` 같은 구체 타입을 만드는 타입 생성자입니다.
`Eq` 타입 클래스를 다시 봅시다.

```{.haskell:hs}
class Eq a where
    (==) :: a -> a -> Bool
    (/=) :: a -> a -> Bool
    x == y = not (x /= y)
    x /= y = not (x == y)
```

타입 선언을 보면 `a`는 구체 타입으로 쓰였습니다. 함수에서 인자와 결과의 타입은 구체 타입이어야 하니까요. `a -> Maybe` 타입의 함수는 없지만 `a -> Maybe a`나 `Maybe Int -> Maybe String` 타입의 함수는 만들 수 있습니다.
그래서 다음과 같이 쓸 수는 없습니다.

```{.haskell:hs}
instance Eq Maybe where
    ...
```

앞서 봤듯 `a`는 구체 타입이어야 하는데 `Maybe`는 구체 타입이 아니기 때문입니다.
`Maybe`는 매개변수 하나를 받아 구체 타입을 만들어 내는 타입 생성자입니다.
존재하는 모든 타입에 대해 `instance Eq (Maybe Int) where`, `instance Eq (Maybe Char) where` 등을 하나하나 쓰는 것도 번거롭습니다.
그러니 다음처럼 쓸 수 있습니다.

```{.haskell:hs}
instance Eq (Maybe m) where
    Just x == Just y = x == y
    Nothing == Nothing = True
    _ == _ = False
```

이는 `Maybe something` 형태의 모든 타입을 `Eq`의 인스턴스로 만들겠다는 말과 같습니다.
실제로 `(Maybe something)`이라고 써도 되지만, 하스켈에서는 보통 한 글자짜리 이름을 고르는 편입니다.
여기서 `(Maybe m)`은 `class Eq a where`의 `a` 자리에 들어갑니다.
`Maybe`는 구체 타입이 아니지만 `Maybe m`은 구체 타입입니다.
소문자 타입 매개변수 `m`을 써서, `m`이 어떤 타입이든 `Maybe m` 형태의 타입을 전부 `Eq`의 인스턴스로 만든다고 한 겁니다.

그런데 문제가 하나 있습니다.
찾을 수 있나요?
`Maybe` 안의 값에 `==`를 적용했지만, 그 값의 타입이 `Eq`에 속한다는 보장이 없습니다!
그래서 `instance` 선언을 다음처럼 수정해야 합니다.

```{.haskell:hs}
instance (Eq m) => Eq (Maybe m) where
    Just x == Just y = x == y
    Nothing == Nothing = True
    _ == _ = False
```

클래스 제약을 추가해야 했습니다!
이 `instance` 선언은 `Maybe m` 형태의 타입을 `Eq`의 인스턴스로 만들되, `Maybe` 안에 들어갈 값의 타입인 `m` 역시 `Eq`의 인스턴스인 경우로 한정한다는 뜻입니다.
실제로 하스켈도 이런 방식으로 인스턴스를 유도합니다.

대개 `class` 선언의 클래스 제약은 한 타입 클래스를 다른 타입 클래스의 하위 클래스로 만들 때 쓰고, `instance` 선언의 클래스 제약은 어떤 타입이 담고 있는 값의 타입에 조건을 붙일 때 씁니다.
예를 들어 여기서는 `Maybe`가 담는 값의 타입도 `Eq`에 속해야 한다고 요구했습니다.

인스턴스를 만들 때 `a -> a -> Bool`의 `a`처럼 타입 선언에서 구체 타입이 필요한 자리가 있다면, 필요한 타입 인자를 주고 괄호를 쳐서 구체 타입이 되게 해야 합니다.

::: {.hintbox}
인스턴스로 만들려는 타입이 `class` 선언의 매개변수 자리를 대신한다는 점을 생각해 보세요.
인스턴스를 만들면 `class Eq a where`의 `a`가 실제 타입으로 바뀌므로, 함수의 타입 선언에도 그 타입을 머릿속으로 넣어 보세요.
`(==) :: Maybe -> Maybe -> Bool`은 말이 안 되지만, `(==) :: (Eq m) => Maybe m -> Maybe m -> Bool`은 말이 됩니다.
하지만 이건 이해를 돕기 위한 생각 실험입니다. 인스턴스를 어떻게 만들든 `==`의 타입은 항상 `(==) :: (Eq a) => a -> a -> Bool`입니다.
:::

아, 한 가지 더 보여 드릴게요!
어떤 타입이 특정 타입 클래스의 인스턴스인지 보고 싶다면 GHCi에서 `:info YourTypeClass`라고 입력하세요.
가령 `:info Num`을 입력하면 그 타입 클래스가 정의하는 함수와 인스턴스 타입 목록이 나옵니다.
`:info`는 타입과 타입 생성자에도 쓸 수 있습니다.
`:info Maybe`를 입력하면 `Maybe`와 관련된 타입 클래스 인스턴스를 모두 보여 줍니다.
`:info`는 함수의 타입 선언도 보여 줍니다.
제법 멋진 기능이죠.

## 예·아니요 타입 클래스 {#a-yes-no-typeclass}

![예와 아니요](assets/images/making-our-own-types-and-typeclasses/yesno.png){.left width=201 height=111}

JavaScript와 몇몇 약한 타입 언어에서는 `if` 식의 조건에 거의 아무 값이나 넣을 수 있습니다.
예를 들어 `if (0) alert("YEAH!") else alert("NO!")`, `if ("") alert ("YEAH!") else alert("NO!")`, `if (false) alert("YEAH") else alert("NO!)` 같은 식의 조건은 모두 거짓으로 간주되어 `NO!` 알림을 띄웁니다.
반면 `if ("WHAT") alert ("YEAH") else alert("NO!")`를 쓰면 `"YEAH!"`가 뜹니다. JavaScript는 비어 있지 않은 문자열을 참으로 간주하기 때문입니다.

하스켈에서는 참과 거짓을 표현할 때 `Bool`만 엄격히 쓰는 쪽이 더 잘 맞지만, 그래도 JavaScript 같은 동작을 한번 구현해 봅시다.
재미로요!
먼저 `class` 선언부터 시작합시다.

```{.haskell:hs}
class YesNo a where
    yesno :: a -> Bool
```

아주 간단합니다.
`YesNo` 타입 클래스는 함수 하나를 정의합니다.
참과 거짓을 어느 정도 구분할 수 있는 타입의 값을 받아, 그 값을 참으로 볼지 거짓으로 볼지 확실하게 알려 주는 함수입니다.
함수에서 `a`를 쓰는 방식을 보면 `a`가 구체 타입이어야 함을 알 수 있습니다.

다음으로 인스턴스를 몇 개 정의해 봅시다.
수의 경우 JavaScript에서처럼 0은 거짓으로, 0이 아닌 수는 참으로 간주하겠습니다.

```{.haskell:hs}
instance YesNo Int where
    yesno 0 = False
    yesno _ = True
```

빈 리스트와 빈 문자열은 거짓으로, 비어 있지 않은 리스트와 문자열은 참으로 봅니다.

```{.haskell:hs}
instance YesNo [a] where
    yesno [] = False
    yesno _ = True
```

리스트에 어떤 타입이 들어 있는지 가정하지 않지만, 리스트 자체를 구체 타입으로 만들기 위해 타입 매개변수 `a`를 넣었다는 점에 주목하세요.
그 밖에는 뭐가 있을까요?
아, `Bool` 자체도 참과 거짓을 담고 있고, 어느 쪽이 어느 쪽인지는 아주 분명하죠.

```{.haskell:hs}
instance YesNo Bool where
    yesno = id
```

응?
`id`가 뭐냐고요?
인자를 받아 그대로 돌려주는 표준 라이브러리 함수입니다. 어차피 여기서 직접 작성했어도 그렇게 했을 겁니다.

`Maybe a`도 인스턴스로 만들어 봅시다.

```{.haskell:hs}
instance YesNo (Maybe a) where
    yesno (Just _) = True
    yesno Nothing = False
```

`Maybe` 내부의 값에 대해 아무 가정도 하지 않았으므로 클래스 제약이 필요 없었습니다.
`Just` 값이면 참으로, `Nothing`이면 거짓으로 본다고 했을 뿐입니다.
그래도 `Maybe` 대신 `(Maybe a)`라고 써야 합니다. `Maybe`가 구체 타입이 아니므로 `Maybe -> Bool` 타입의 함수는 존재할 수 없지만 `Maybe a -> Bool`은 문제없기 때문입니다.
이제 `Maybe something` 형태라면 그 `something`이 어떤 타입이든 `YesNo`에 속합니다. 꽤 멋지죠.

앞에서 이진 탐색 트리를 나타내는 `Tree a` 타입을 정의했습니다.
빈 트리는 거짓으로, 비어 있지 않은 트리는 참으로 본다고 정할 수 있습니다.

```{.haskell:hs}
instance YesNo (Tree a) where
    yesno EmptyTree = False
    yesno _ = True
```

신호등도 예나 아니요에 해당하는 값이 될 수 있을까요?
그럼요.
빨간불이면 멈춥니다.
초록불이면 갑니다.
노란불이면요?
글쎄요, 저는 아드레날린을 즐기는지라 보통 노란불에 그냥 지나갑니다.

```{.haskell:hs}
instance YesNo TrafficLight where
    yesno Red = False
    yesno _ = True
```

좋아요, 인스턴스를 몇 개 만들었으니 이제 가지고 놀아 봅시다!

```{.haskell:hs}
ghci> yesno $ length []
False
ghci> yesno "haha"
True
ghci> yesno ""
False
ghci> yesno $ Just 0
True
ghci> yesno True
True
ghci> yesno EmptyTree
False
ghci> yesno []
False
ghci> yesno [0,0,0]
True
ghci> :t yesno
yesno :: (YesNo a) => a -> Bool
```

잘 됩니다!
이번에는 `if`와 같은 일을 하되 `YesNo` 값을 쓸 수 있는 함수를 만들어 봅시다.

```{.haskell:hs}
yesnoIf :: (YesNo y) => y -> a -> a -> a
yesnoIf yesnoVal yesResult noResult = if yesno yesnoVal then yesResult else noResult
```

꽤 간단하죠.
예 또는 아니요로 해석할 수 있는 값 하나와, 그 밖의 값 두 개를 받습니다.
첫 인자가 예에 해당하면 두 값 중 앞의 것을, 아니면 뒤의 것을 돌려줍니다.

```{.haskell:hs}
ghci> yesnoIf [] "YEAH!" "NO!"
"NO!"
ghci> yesnoIf [2,3,4] "YEAH!" "NO!"
"YEAH!"
ghci> yesnoIf True "YEAH!" "NO!"
"YEAH!"
ghci> yesnoIf (Just 500) "YEAH!" "NO!"
"YEAH!"
ghci> yesnoIf Nothing "YEAH!" "NO!"
"NO!"
```

## Functor 타입 클래스 {#the-functor-typeclass}

지금까지 표준 라이브러리의 여러 타입 클래스를 만났습니다.
값의 순서를 비교하는 `Ord`를 써 보았습니다.
값이 같은지 판별하는 `Eq`와도 친해졌습니다.
값을 문자열로 표시하는 인터페이스를 제공하는 `Show`도 보았습니다.
문자열을 어떤 타입의 값으로 바꾸고 싶으면 우리의 친구 `Read`가 도와줍니다.
이제 `Functor`{.label .class} 타입 클래스를 살펴보겠습니다. 핵심은 안에 있는 값에 함수를 적용할 수 있는 대상을 위한 클래스라는 겁니다.
하스켈에서는 리스트의 원소마다 함수를 적용하는 패턴이 매우 흔하므로, 아마 리스트가 떠오를 겁니다.
맞습니다. 리스트 타입 생성자는 `Functor`의 인스턴스입니다.

`Functor` 타입 클래스를 알아보는 데 구현을 보는 것보다 더 좋은 방법이 있을까요?
한번 들여다봅시다.

```{.haskell:hs}
class Functor f where
    fmap :: (a -> b) -> f a -> f b
```

![나는 펑터다!!!](assets/images/making-our-own-types-and-typeclasses/functor.png){.right width=220 height=441}

좋습니다.
함수 `fmap` 하나를 정의하고 기본 구현은 제공하지 않습니다.
`fmap`의 타입이 흥미롭습니다.
이전의 타입 클래스 정의에서는 인스턴스 타입의 자리를 맡은 타입 변수가 구체 타입을 나타냈습니다. `(==) :: (Eq a) => a -> a -> Bool`의 `a`가 그 예입니다.
하지만 여기의 `f`는 `Int`, `Bool`, `Maybe String`처럼 값이 가질 수 있는 구체 타입이 아니라 타입 매개변수를 하나 받는 타입 생성자입니다.
짧게 복습하면 `Maybe Int`는 구체 타입이고, `Maybe`는 타입 하나를 매개변수로 받는 타입 생성자입니다.
아무튼 `fmap`은 한 타입의 값을 다른 타입의 값으로 바꾸는 함수와 첫 번째 타입을 적용한 펑터(functor) 값을 받아, 두 번째 타입을 적용한 펑터 값을 돌려줍니다.

조금 헷갈리더라도 걱정 마세요.
예를 몇 개 보면 곧 이해할 수 있습니다.
음, `fmap`의 타입 선언을 보니 무언가 떠오르네요.
`map`의 타입 시그니처는 `map :: (a -> b) -> [a] -> [b]`입니다.

아, 흥미롭죠!
한 타입에서 다른 타입으로 가는 함수와 첫 번째 타입의 리스트를 받아, 두 번째 타입의 리스트를 돌려줍니다.
여러분, 펑터를 하나 찾은 것 같네요!
사실 `map`은 리스트에서만 동작하는 `fmap`일 뿐입니다.
리스트 타입 생성자가 `Functor` 타입 클래스의 인스턴스인 방식은 다음과 같습니다.

```{.haskell:hs}
instance Functor [] where
    fmap = map
```

이게 전부입니다!
`instance Functor [a] where`라고 쓰지 않았다는 점에 주목하세요. `fmap :: (a -> b) -> f a -> f b`를 보면 `f`는 타입 하나를 받는 타입 생성자여야 합니다.
`[a]`는 이미 어떤 원소 타입을 가진 리스트의 구체 타입인 반면, `[]`는 타입 하나를 받아 `[Int]`, `[String]`, 심지어 `[[String]]` 같은 타입을 만드는 타입 생성자입니다.

리스트에서 `fmap`은 `map`과 같으므로 어느 쪽을 쓰든 같은 결과를 얻습니다.

```{.haskell:hs}
map :: (a -> b) -> [a] -> [b]
ghci> fmap (*2) [1..3]
[2,4,6]
ghci> map (*2) [1..3]
[2,4,6]
```

빈 리스트에 `map`이나 `fmap`을 쓰면 어떻게 될까요?
물론 빈 리스트를 얻습니다.
타입이 `[a]`인 빈 리스트를 타입이 `[b]`인 빈 리스트로 바꿀 뿐입니다.

상자처럼 생각할 수 있는 타입은 펑터가 될 수 있습니다.
리스트를 작은 칸이 끝없이 이어지는 상자로 생각해 보세요. 모든 칸이 비어 있을 수도, 하나만 채워져 있을 수도, 여러 칸이 채워져 있을 수도 있습니다.
또 무엇을 상자에 비유할 수 있을까요?
`Maybe a` 타입이 한 예입니다.
어떤 의미에서 이 타입은 빈 상자이거나 물건 하나가 든 상자입니다. 비어 있으면 `Nothing`이고, `"HAHA"` 같은 것이 하나 들어 있으면 `Just "HAHA"`입니다.
`Maybe`의 펑터 인스턴스는 다음과 같습니다.

```{.haskell:hs}
instance Functor Maybe where
    fmap f (Just x) = Just (f x)
    fmap f Nothing = Nothing
```

`YesNo`에서 `Maybe`를 다룰 때와 달리 `instance Functor (Maybe m) where` 대신 `instance Functor Maybe where`라고 쓴 것을 다시 한번 눈여겨보세요.
`Functor`에는 구체 타입이 아니라 타입 하나를 받는 타입 생성자가 필요합니다.
머릿속에서 `f`들을 `Maybe`로 바꿔 보면, 이 경우 `fmap`의 타입은 `(a -> b) -> Maybe a -> Maybe b`가 됩니다. 말이 되죠.
반면 `f`를 `(Maybe m)`으로 바꾸면 `(a -> b) -> Maybe m a -> Maybe m b`가 될 텐데, `Maybe`는 타입 매개변수를 하나만 받으니 전혀 말이 되지 않습니다.

아무튼 `fmap`의 구현은 아주 간단합니다.
빈 값인 `Nothing`을 받으면 그대로 `Nothing`을 돌려줍니다.
빈 상자에 함수를 적용하면 빈 상자가 나오는 거죠.
당연합니다.
빈 리스트에 함수를 매핑하면 빈 리스트가 돌아오는 것과 같습니다.
비어 있지 않고 `Just` 안에 값 하나가 들어 있다면, 그 `Just` 안의 값에 함수를 적용합니다.

```{.haskell:hs}
ghci> fmap (++ " HEY GUYS IM INSIDE THE JUST") (Just "Something serious.")
Just "Something serious. HEY GUYS IM INSIDE THE JUST"
ghci> fmap (++ " HEY GUYS IM INSIDE THE JUST") Nothing
Nothing
ghci> fmap (*2) (Just 200)
Just 400
ghci> fmap (*2) Nothing
Nothing
```

값에 함수를 적용할 수 있어 `Functor`의 인스턴스로 만들 수 있는 또 다른 예는 우리의 `Tree a` 타입입니다.
값을 여러 개 담거나 아무것도 담지 않는다는 점에서 상자와 비슷하고, `Tree` 타입 생성자가 받는 타입 매개변수는 정확히 하나입니다.
`fmap`을 `Tree`만을 위해 만든 함수로 보면 타입 시그니처는 `(a -> b) -> Tree a -> Tree b`입니다.
이 경우에는 재귀를 사용하겠습니다.
빈 트리에 매핑하면 빈 트리가 됩니다.
비어 있지 않은 트리에 매핑하면 루트 값은 함수를 적용한 값이 되고, 왼쪽과 오른쪽의 서브트리는 각각 기존의 서브트리에 같은 함수를 매핑한 결과가 됩니다.

```{.haskell:hs}
instance Functor Tree where
    fmap f EmptyTree = EmptyTree
    fmap f (Node x leftsub rightsub) = Node (f x) (fmap f leftsub) (fmap f rightsub)
```

```{.haskell:hs}
ghci> fmap (*2) EmptyTree
EmptyTree
ghci> fmap (*4) (foldr treeInsert EmptyTree [5,7,3,2,1,7])
Node 28 (Node 4 EmptyTree (Node 8 EmptyTree (Node 12 EmptyTree (Node 20 EmptyTree EmptyTree)))) EmptyTree
```

좋습니다!
그럼 `Either a b`는 어떨까요?
이것도 펑터가 될 수 있을까요?
`Functor`는 타입 매개변수를 하나만 받는 타입 생성자를 요구하지만, `Either`는 둘을 받습니다.
흠!
좋은 방법이 있네요. `Either`에 인자를 하나만 주어 부분 적용하면, 인자를 한 개 더 받을 자리가 남습니다.
표준 라이브러리에서 `Either a`를 펑터로 만드는 방식은 다음과 같습니다.

```{.haskell:hs}
instance Functor (Either a) where
    fmap f (Right x) = Right (f x)
    fmap f (Left x) = Left x
```

자, 여기서 뭘 한 걸까요?
그냥 `Either`가 아니라 `Either a`를 인스턴스로 만든 것을 볼 수 있습니다.
`Either`는 매개변수 두 개를 받지만 `Either a`는 하나만 받는 타입 생성자이기 때문입니다.
`fmap`을 `Either a` 전용이라고 생각하면 타입 시그니처는 `(b -> c) -> Either a b -> Either a c`입니다. 이는 `(b -> c) -> (Either a) b -> (Either a) c`와 같습니다.
구현에서는 값 생성자가 `Right`일 때만 함수를 적용하고 `Left`일 때는 적용하지 않았습니다.
왜 그럴까요?
`Either a b` 타입이 어떻게 정의되는지 다시 보면 대략 이렇습니다.

```{.haskell:hs}
data Either a b = Left a | Right b
```

같은 함수 하나를 두 경우에 모두 적용하려면 `a`와 `b`가 같은 타입이어야 합니다.
예를 들어 문자열을 받아 문자열을 돌려주는 함수를 매핑하는데, `b`는 문자열이고 `a`는 수라면 제대로 될 리가 없죠.
`Either` 전용 `fmap`의 타입을 보면 두 번째 매개변수는 바뀌어도 첫 번째는 그대로여야 합니다. 그 첫 번째 매개변수가 `Left`가 담는 값의 타입입니다.

`Left`를 옆면에 왜 비어 있는지 설명하는 오류 메시지가 적힌 빈 상자로 보면, 앞의 상자 비유와도 잘 어울립니다.

`Data.Map`의 맵도 값을 담을 수 있으므로 펑터로 만들 수 있습니다. 물론 아무것도 담지 않을 수도 있죠!
`Map k v`의 경우 `fmap`은 `Map k v` 타입의 맵에서 각 값에 `v -> v'` 함수를 적용해 `Map k v'` 타입의 맵을 돌려줍니다.

::: {.hintbox}
참고로 `'`는 값 이름에서와 마찬가지로 타입 이름에서도 특별한 뜻이 없습니다.
서로 비슷하지만 조금 달라졌다는 것을 나타내려고 이렇게 씁니다.
:::

`Map k`를 `Functor`의 인스턴스로 만드는 방법을 직접 생각해 보세요!

`Functor`를 통해 타입 클래스로 상당히 흥미로운 고차 개념을 표현할 수 있다는 걸 알아보았습니다.
타입을 부분 적용하고 인스턴스를 만드는 연습도 더 해 보았습니다.
뒤의 장에서는 펑터에 적용되는 법칙도 살펴볼 겁니다.

::: {.hintbox}
**한 가지만 더!**
펑터는 몇 가지 법칙을 따라야 합니다. 그래야 매번 따져 보지 않아도 믿고 쓸 수 있는 성질을 가집니다.
리스트 `[1,2,3,4]`에 `fmap (+1)`을 쓰면 거꾸로 된 `[5,4,3,2]`가 아니라 `[2,3,4,5]`를 기대합니다.
어떤 리스트에 `fmap (\a -> a)`를 적용하면 같은 리스트가 돌아오리라고 기대합니다. `\a -> a`는 인자를 그대로 반환하는 항등 함수니까요.
예를 들어 `Tree`에 잘못된 펑터 인스턴스를 만들어 두면, 모든 왼쪽 서브트리 원소가 해당 노드보다 작고 오른쪽 서브트리 원소가 더 큰 트리에 `fmap`을 사용했을 때 그런 성질이 깨진 트리가 나올 수도 있습니다.
펑터 법칙은 뒤의 장에서 더 자세히 살펴봅니다.
:::

## 카인드와 타입 다루기 {#kinds-and-some-type-foo}

![타입 고수](assets/images/making-our-own-types-and-typeclasses/typefoo.png){.right width=287 height=400}

타입 생성자는 다른 타입들을 매개변수로 받아 최종적으로 구체 타입을 만들어 냅니다.
값을 인자로 받아 값을 만들어 내는 함수가 떠오르네요.
앞에서 함수처럼 타입 생성자도 부분 적용할 수 있음을 보았습니다. 예를 들어 `Either String`은 타입 하나를 받아 `Either String Int` 같은 구체 타입을 만듭니다.
참 흥미로운 이야기입니다.
앞서 타입 선언을 사용해 값이 함수에 어떻게 적용되는지 형식적으로 설명했듯이, 이 절에서는 타입이 타입 생성자에 어떻게 적용되는지 형식적으로 살펴보겠습니다.
**하스켈 탐험을 계속하기 위해 이 절을 꼭 읽어야 하는 건 아닙니다.** 이해되지 않아도 걱정하지 마세요.
다만 이 내용을 이해하면 타입 시스템을 훨씬 깊이 이해할 수 있습니다.

`3`, `"YEAH"`, `takeWhile` 같은 값에는 각각 타입이 있습니다. 함수도 다른 곳에 전달할 수 있으므로 값입니다.
타입은 값의 성질을 따져 볼 수 있도록 각 값에 붙어 있는 작은 꼬리표입니다.
그런데 타입에도 **카인드(kind)**라는 자체 꼬리표가 있습니다.
카인드는 말하자면 타입의 타입입니다.
조금 이상하고 헷갈리게 들릴 수 있지만, 사실 아주 멋진 개념입니다.

카인드란 무엇이고 어디에 쓸까요?
GHCi의 `:k` 명령으로 어떤 타입의 카인드를 살펴봅시다.

```{.haskell:hs}
ghci> :k Int
Int :: *
```

별표요?
좀 독특하네요.
무슨 뜻일까요?
`*`는 그 타입이 구체 타입이라는 뜻입니다.
구체 타입은 타입 매개변수를 더 받지 않는 타입입니다. 값이 가질 수 있는 타입은 구체 타입뿐입니다.
`*`를 소리 내어 읽어야 한다면, 아직 그럴 일은 없었지만, *별표*나 그냥 *타입*이라고 읽을 겁니다.

그럼 `Maybe`의 카인드는 무엇인지 봅시다.

```{.haskell:hs}
ghci> :k Maybe
Maybe :: * -> *
```

`Maybe` 타입 생성자는 `Int` 같은 구체 타입 하나를 받아 `Maybe Int` 같은 구체 타입을 돌려줍니다.
이 카인드가 바로 그 사실을 알려 줍니다.
`Int -> Int`가 `Int`를 받아 `Int`를 돌려주는 함수를 뜻하듯, `* -> *`는 구체 타입 하나를 받아 구체 타입을 돌려주는 타입 생성자를 뜻합니다.
`Maybe`에 타입 인자를 적용하고, 결과 타입의 카인드를 확인해 봅시다.

```{.haskell:hs}
ghci> :k Maybe Int
Maybe Int :: *
```

예상한 대로군요!
`Maybe`에 타입 인자를 적용해 구체 타입을 얻었습니다. `* -> *`가 그런 뜻이었죠.
비슷한 예로 `:t isUpper`와 `:t isUpper 'A'`를 해볼 수 있습니다. 물론 타입과 카인드는 서로 다르므로 완전히 같은 것은 아닙니다.
`isUpper`는 타입이 `Char -> Bool`이고, `isUpper 'A'`는 값이 `True`이므로 타입이 `Bool`입니다.
다만 두 타입의 카인드는 모두 `*`입니다.

값에 `:t`를 써서 타입을 알아내듯, 타입에 `:k`를 써서 카인드를 알아냈습니다.
앞서 말했듯 타입은 값의 꼬리표이고 카인드는 타입의 꼬리표입니다. 두 가지 사이에는 서로 닮은 점이 있습니다.

다른 카인드도 살펴봅시다.

```{.haskell:hs}
ghci> :k Either
Either :: * -> * -> *
```

아하, `Either`가 구체 타입 두 개를 매개변수로 받아 구체 타입을 만든다는 뜻입니다.
값 두 개를 받아 무언가를 돌려주는 함수의 타입 선언처럼 보이기도 합니다.
타입 생성자도 함수처럼 커리되므로 부분 적용할 수 있습니다.

```{.haskell:hs}
ghci> :k Either String
Either String :: * -> *
ghci> :k Either String Int
Either String Int :: *
```

`Either`를 `Functor`의 인스턴스로 만들려고 할 때 부분 적용이 필요했습니다. `Functor`는 매개변수를 하나만 받는 타입 생성자를 요구하는데 `Either`는 둘을 받기 때문입니다.
다시 말해 `Functor`는 카인드가 `* -> *`인 타입 생성자를 원하므로, `Either`를 부분 적용해 원래의 `* -> * -> *` 대신 `* -> *` 카인드를 얻어야 했습니다.
`Functor`의 정의를 다시 보면,

```{.haskell:hs}
class Functor f where
    fmap :: (a -> b) -> f a -> f b
```

타입 변수 `f`는 구체 타입 하나를 받아 구체 타입을 만드는 역할로 쓰입니다.
함수에서 값의 타입으로 사용되므로 적용 결과가 구체 타입이어야 한다는 것을 알 수 있습니다.
이를 통해 `Functor`와 친구가 되고 싶은 타입 생성자는 카인드가 `* -> *`여야 함을 알 수 있습니다.

이제 타입을 조금 더 가지고 놀아 봅시다.
지금 즉석에서 만든 타입 클래스를 보세요.

```{.haskell:hs}
class Tofu t where
    tofu :: j a -> t a j
```

이야, 낯설게 생겼네요.
이 이상한 타입 클래스의 인스턴스가 될 수 있는 타입을 어떻게 만들까요?
어떤 카인드여야 할지부터 살펴봅시다.
`j a`는 `tofu` 함수가 인자로 받는 값의 타입이므로 카인드가 `*`여야 합니다.
`a`의 카인드를 `*`로 두면 `j`의 카인드는 `* -> *`라고 추론할 수 있습니다.
한편 `t`는 타입 두 개를 받고 구체 타입을 만들어야 합니다.
`a`의 카인드가 `*`이고 `j`의 카인드가 `* -> *`임을 알았으니, `t`의 카인드는 `* -> (* -> *) -> *`라고 추론할 수 있습니다.
즉 구체 타입 `a`와 구체 타입 하나를 받는 타입 생성자 `j`를 받아 구체 타입을 만듭니다.
와.

그럼 카인드가 `* -> (* -> *) -> *`인 타입 생성자를 만들어 봅시다.
다음은 한 가지 방법입니다.

```{.haskell:hs}
data Frank a b  = Frank {frankField :: b a} deriving (Show)
```

이 타입 생성자의 카인드가 `* -> (* -> *) -> *`라는 걸 어떻게 알 수 있을까요?
대수적 자료형의 필드는 값을 담기 위한 것이니, 필드 타입의 카인드는 당연히 `*`여야 합니다.
`a`의 카인드를 `*`로 두면 `b`는 타입 인자 하나를 받으므로 카인드가 `* -> *`입니다.
이제 `Frank`의 매개변수 `a`와 `b`의 카인드를 모두 알았으니, `Frank`의 카인드가 `* -> (* -> *) -> *`라는 것을 알 수 있습니다. 첫 `*`는 `a`에, `(* -> *)`는 `b`에 해당합니다.
`Frank` 값을 몇 개 만들어 타입을 확인해 봅시다.

```{.haskell:hs}
ghci> :t Frank {frankField = Just "HAHA"}
Frank {frankField = Just "HAHA"} :: Frank [Char] Maybe
ghci> :t Frank {frankField = Node 'a' EmptyTree EmptyTree}
Frank {frankField = Node 'a' EmptyTree EmptyTree} :: Frank Char Tree
ghci> :t Frank {frankField = "YES"}
Frank {frankField = "YES"} :: Frank Char []
```

흠.
`frankField`의 타입은 `b a` 형태이므로 그 필드에 들어갈 값의 타입도 그와 같은 형태여야 합니다.
예를 들어 타입이 `Maybe [Char]`인 `Just "HAHA"`를 넣을 수 있고, 타입이 `[Char]`인 `['Y','E','S']`도 넣을 수 있습니다. 우리 리스트 타입을 썼다면 `List Char`가 되었을 겁니다.
`Frank` 값들의 타입이 `Frank`의 카인드와 들어맞는 것이 보입니다.
`[Char]`의 카인드는 `*`이고, `Maybe`의 카인드는 `* -> *`입니다.
값이 가질 수 있는 타입은 모든 인자가 적용된 구체 타입이어야 하므로, `Frank blah blaah` 형태로 값의 타입을 만들면 그 카인드는 `*`입니다.

`Frank`를 `Tofu`의 인스턴스로 만드는 것은 아주 간단합니다.
`tofu`는 `j a` 형태의 값, 예를 들면 `Maybe Int` 타입의 값을 받아 `t a j` 타입의 값을 돌려줍니다.
따라서 `t`를 `Frank`로, `a`를 `Int`로, `j`를 `Maybe`로 바꾸면 결과 타입은 `Frank Int Maybe`입니다.

```{.haskell:hs}
instance Tofu Frank where
    tofu x = Frank x
```

```{.haskell:hs}
ghci> tofu (Just 'a') :: Frank Char Maybe
Frank {frankField = Just 'a'}
ghci> tofu ["HELLO"] :: Frank [Char] []
Frank {frankField = ["HELLO"]}
```

별로 쓸모 있는 예는 아니지만, 타입을 다루는 연습은 되었네요.
조금 더 타입을 가지고 놀아 봅시다.
다음 자료형이 있습니다.

```{.haskell:hs}
data Barry t k p = Barry { yabba :: p, dabba :: t k }
```

이제 이것을 `Functor`의 인스턴스로 만들고 싶습니다.
`Functor`는 카인드가 `* -> *`인 타입 생성자를 원하는데 `Barry`의 카인드는 그렇지 않아 보입니다.
`Barry`의 카인드는 무엇일까요?
타입 매개변수를 세 개 받으므로 카인드는 `something -> something -> something -> *` 형태입니다.
`p`는 구체 타입이므로 카인드가 `*`라고 봐도 좋습니다.
`k`의 카인드를 `*`로 두면, 그에 따라 `t`의 카인드는 `* -> *`입니다.
자리 표시자로 썼던 *something*을 각 카인드로 바꿔 넣으면 `(* -> *) -> * -> * -> *`가 됩니다.
GHCi에서 확인해 봅시다.

```{.haskell:hs}
ghci> :k Barry
Barry :: (* -> *) -> * -> * -> *
```

아, 맞았네요.
뿌듯하죠.
이 타입 생성자를 `Functor`의 인스턴스로 만들려면 처음 두 타입 인자를 부분 적용해 `* -> *`만 남겨야 합니다.
그러므로 인스턴스 선언의 시작은 `instance Functor (Barry a b) where`가 됩니다.
`fmap`을 `Barry`만을 위한 함수로 보면 타입은 `fmap :: (a -> b) -> Barry c d a -> Barry c d b`입니다. `Functor`의 `f` 자리에 `Barry c d`를 넣었을 뿐입니다.
`Barry`의 세 번째 타입 매개변수가 바뀌어야 하는데, 다행히 이 매개변수는 별도의 필드에 쓰입니다.

```{.haskell:hs}
instance Functor (Barry a b) where
    fmap f (Barry {yabba = x, dabba = y}) = Barry {yabba = f x, dabba = y}
```

됐습니다!
첫 번째 필드에 `f`를 적용했을 뿐입니다.

이 절에서는 타입 매개변수가 어떻게 동작하는지 알아보고 카인드로 어느 정도 형식화해 보았습니다. 함수 매개변수를 타입 선언으로 형식화한 것과 비슷합니다.
함수와 타입 생성자 사이에 흥미로운 공통점이 있다는 것도 보았습니다.
물론 둘은 전혀 다른 것입니다.
실제로 하스켈을 쓰면서 지금처럼 카인드를 직접 따지고 손으로 추론할 일은 거의 없습니다.
표준 타입 클래스의 인스턴스를 만들 때도 보통은 필요한 카인드가 `* -> *`나 `*`가 되도록 구체화하면 됩니다. 그래도 어떻게, 왜 그렇게 동작하는지 알아 두면 좋습니다.
타입에도 자체 타입이 있다는 사실이 흥미롭기도 하고요.
다시 말하지만 다음 내용을 읽으려면 여기서 다룬 내용을 전부 이해할 필요는 없습니다. 하지만 카인드가 어떻게 동작하는지 이해했다면 하스켈 타입 시스템의 기초는 아주 탄탄한 셈입니다.


<!-- Korean translation of Learn You a Haskell for Great Good! by Miran Lipovača and community contributors. Unofficial translation, not professionally reviewed. Original: https://github.com/learnyouahaskell/learnyouahaskell.github.io/tree/7304da44e940950dbefcf27ca482f86342e2eef2 . CC BY-NC-SA 3.0: https://creativecommons.org/licenses/by-nc-sa/3.0/ -->
