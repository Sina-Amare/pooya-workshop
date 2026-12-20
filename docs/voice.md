# Persian voice: how a Persian product's copy is written

Copy this into a Persian product's public docs, as its design system's voice section or `docs/voice.md`, and point that project's AGENTS.md at it as the one home of these rules. The project then adds what is its own: a glossary, the market's terms, its own table of the owner's rewrites and its own before-and-after pairs.

The rules and examples come from PremShop, a shop selling digital subscriptions, where the owner set and corrected them between 2026-11-09 and 2026-11-25. The examples carry the judgment; the rules only name it. An example is a judgment to reuse, never a wording to stamp: copying one example's shape onto every line produces copy that reads as generated, however correct each line is.

## The standard

Persian copy is short, clear and natural, and gives the reader enough to understand what happened and decide what to do. That can include reassurance, a reason to buy or a detail that affects price, delivery or access. Professional is not formal, natural is not colloquial, and longer is not better (the owner, 2026-11-24); the FAQ is the one surface written conversationally (Register). Read each message as a whole before shipping it: correct phrases joined together can still make an awkward sentence.

## How to write a line

Before writing, read the examples below for the surface at hand, then take every new or changed line through these steps in order:

1. **The situation, in Persian.** Who actually sees the line and what they know, what just happened and what they do next. A customer knows nothing of the product's counters, limits or networks; an operator knows the business but not its code. The line is said the way a Persian speaker would say it to that reader, never translated from the system's view (Written in Persian, How a translated line gives itself away).
2. **Whether it belongs.** Read it beside the heading, status, labels and buttons already on screen. Keeping, rewriting, shortening and deleting are equally good outcomes (Decide whether the text belongs).
3. **The facts behind it.** A line is a claim about one code branch. Check the recipient, amount, limit and deadline, and what has and has not happened in that branch (The facts behind the words).
4. **The words.** Write for the surface and in the owner's taste (Register, Rules for every register, Building a line, The owner's rewrites).
5. **The rendered result.** Read the line on its page at phone and desktop widths in every state that shows it, as the buyer or operator would: plain-text email beside HTML, bot and SMS messages on their own (Read it the way the reader would).
6. **A second reader.** Someone who did not write the line reads it, and the owner sees changed lines beside the old ones in their rendered context (Checks).

A builder writes no final Persian line in passing while coding: every new or changed line gets this pass of its own before the review, and the step's report lists the lines together for the owner.

## Written in Persian

The owner's strict rule (2026-11-14): a line is thought and written in Persian, starting from its situation, and said the way a Persian speaker would say it to that reader. It is never an English sentence carried over word by word, however correct: «درخواست کد ثبت شد» is "request submitted", «بررسی کنید» is "check", «در اختیار کسی نگذارید» is "do not share", and each is rewritten from the situation, not polished.

## How a translated line gives itself away

A line can be true to its code, spelled right and still read as a machine's. That happens when it starts from what the system knows (a count, a limit, a status) and is then put into Persian word by word. Checking a line against its code proves it true, not natural; naturalness is judged from the reader's seat (steps 1 and 4). The owner rejected a whole round of such lines on 2026-12-06, each one checked and accurate.

| Tell | Translated | Said in Persian | Why |
|---|---|---|---|
| The system's state instead of the reader's | «از این شبکه پشت سر هم جستجو شده است.» | «فعلاً نمی‌توانید جستجو کنید.» and «یک دقیقه دیگر دوباره امتحان کنید.» | The customer knows nothing of a network or a limit, and on a shared connection did nothing wrong. They know search stopped; say that and when to try again. |
| An English heading kept in its shape | «چه چیزهایی می‌گیرید» ("What you get") | «امکانات» | A Persian product page names this part in one word; the question is an English marketing habit. |
| A noun where a person says a verb | «این کد تخفیف به تعداد مجاز استفاده رسیده است.» | «ظرفیت این کد تخفیف تمام شده است.», and for one customer «از این کد تخفیف قبلاً استفاده کرده‌اید.» | "Allowed count" is a database column. A shopkeeper says the code is used up, or that you already used it. |
| A passive with nobody doing it | «تعداد ایمیل‌های ارسالی خوانده نشد.» | «تعداد ایمیل‌های فرستاده‌شده در دسترس نیست، پس فعلاً فقط ایمیل‌های امنیتی را می‌فرستیم.» | Say what the reader faces and what the business does about it; «ما» for its own acts. A status every app uses, «ارسال کد ناموفق بود», is natural as it is (the owner's rewrites): the tell is a passive whose subject the reader cannot picture, like a count being read. |
| A manual's clause order | «اگر قبلاً با حساب کاربری‌تان محصولی به سبد خرید اضافه کرده‌اید، پس از ورود به حساب آن را همین‌جا می‌بینید.» | «قبلاً با حسابتان محصولی به سبد اضافه کرده بودید؟ وارد شوید تا آن را اینجا ببینید.» | Ask the question the customer has, then give the step; the link is the verb. |
| A status said as a report | «پیش‌نمایش نشان می‌دهد تغییرات فرم چگونه دیده می‌شوند.» | «اینجا تغییرات را پیش از ذخیره می‌بینید. تا فرم را ذخیره نکنید، در سایت چیزی عوض نمی‌شود.» | Say what the operator sees and the one fact that matters: nothing is live yet. |
| Two words for one thing | «ظرفیت» in one line and «سقف» in the next, for the same quota | One word, «سهمیه», in every line about it | The reader learns one word per thing; a new word reads as a new thing. |

The method: never edit the old sentence, since a polished translation is still a translation. Put it away, picture the reader at that moment (what they just did, what is on their screen, what they will do next) and say the line to them aloud as a Persian shopkeeper would. Write down what you said, then check it against the code (step 3). A line that cannot be said aloud without sounding like a form is still translated. The product's register test lists the tells a pattern can catch (Checks); a tell found in review joins it with one line it catches and one it leaves alone.

## Decide whether the text belongs

Start with the page or message a reader actually gets. Read the heading, status, field label, buttons and surrounding text together; for a notification, the subject, body and action in that order. Ask what the reader still needs to know or do. Keep a good existing line, and go back to an older one when it was better. Remove a line that repeats an answer already visible beside it. Use a label or a short phrase for a field, value or relationship; write a sentence when the reader needs an explanation, a condition or a next step.

- A delay email whose heading says the time changed needs the new deadline next, not a sentence saying delivery was deferred.
- A visible form can make «اطلاعات را در فرم زیر وارد کنید.» unnecessary; a reader with no form still needs the other route. Check mixed cases, because the route can differ by item.
- A paragraph telling the buyer to choose a product repeats an empty cart's title and its «دیدن محصولات» button. Signing in to recover an earlier cart is a different action and deserves a line.
- A refund form must say the bank transfer happens first and the panel only records it. A button such as «ثبت واریز بازپرداخت» is too short to carry that, or the fact that the record cannot be corrected after saving.

## Read it the way the reader would

Use familiar verbs and put the fact or action where the reader finds it on the first pass. Official-looking grammar can hide the subject or make something simple sound like a system operation.

| Context | Earlier copy | Better copy | Why |
|---|---|---|---|
| Empty category | «هنوز محصولی در این دسته برای خرید قرار نگرفته است.» | «فعلاً محصولی در این دسته نداریم.» | The category already has a name. Say what the reader came to learn; «فعلاً» leaves room for change. |
| Ending a state someone else already ended | «تعطیلی فعالی برای پایان دادن وجود ندارد.» | «فروشگاه در حالت تعطیلی نیست.» | Name the state on the screen, not a missing record. |
| The code did not arrive | «اگر کد نرسیده است، ببینید شماره‌ی بالای صفحه درست نوشته شده باشد.» | «کد نرسید؟ شماره موبایلتان را بررسی کنید.» | Start with the problem and name the thing to check, beside the number and its change link. |
| Sorting help in a panel | «موارد با عدد کوچک‌تر بالاتر نمایش داده می‌شوند.» | «عدد کمتر، اولویت بیشتر» | The field already says «ترتیب نمایش»; the operator needs only the direction. |
| A cancellation's cause | «علت: عدم دریافت اطلاعات موردنیاز برای فعال‌سازی در مهلت تعیین‌شده.» | «اطلاعات فعال‌سازی را در مهلت تعیین‌شده دریافت نکردیم.» | A direct verb makes the cause clear. A standalone notice also names the deadline and what started it. |
| A resent code | «کد جدید با پیامک فرستاده شد.» | «کد جدید را برایتان پیامک کردیم.» | The verb a reader expects, and what the business actually did. A queued request says only what is known at that point. |

## The owner's rewrites

The owner's rewrites are the model to imitate, in every project. Each project's voice section keeps its own table of them, each beside the line it replaced, and a test fails when the code no longer holds one (Checks). These are the owner's rewrites so far, from PremShop:

| Rejected | The owner's line | What changed |
|---|---|---|
| «برای دریافت کد در تلگرام، باید قبلاً آن را از صفحه‌ی حساب کاربری وصل کرده باشید.» | «برای دریافت کد در تلگرام باید از قبل آن را از صفحه‌ی حساب کاربری به حساب تلگرامتان متصل کرده باشید.» | One sentence names what connects to what; «وصل کرده باشید» alone left it open. |
| «درخواست کد ثبت شد. ربات پریمشاپ را در تلگرام بررسی کنید.» | «کد به ربات پرم‌شاپ در حساب تلگرام شما فرستاده شد.», with the bot's name as the link | What happened and where, and the link is the next step. «ثبت شد» and «بررسی کنید» were translated, and the brand was misspelled. |
| «این کد را در اختیار کسی نگذارید.» | «این کد را به کسی ندهید.» | Persian, not an English warning carried over. |
| «اطلاعات ورود اکانت یا کد تحویل‌شده کار نمی‌کند.» | «اطلاعات ورود اکانت یا کد تحویل‌داده‌شده درست نیست.» | «تحویل‌داده‌شده» and «درست نیست», which names what is wrong. |
| «نظر می‌تواند تا ۱۰۰۰ نویسه باشد.» | «تا ۱۰۰۰ کاراکتر می‌توانید بنویسید.» | The ordinary word, addressed to the reader. |
| «۴ از ۵، بر اساس ۱ نظر» | «۴ از ۵ · ۱ نظر» | The rating and count are enough. |
| «خریدار تأییدشده» | «خریدار» | Being able to write a review already requires a purchase. |
| «نظرتان در انتظار بررسی است.» | «اگر نظرتان تأیید شود، در صفحه‌ی محصول دیده می‌شود.» | What can happen next, and on what it depends. |
| «با این حساب تلگرام در هر ۲۴ ساعت بیشتر از ۵ بار نمی‌توانید اتصال را تأیید کنید. پس از پایان این بازه دوباره امتحان کنید.» | «با این حساب تلگرام در هر ۲۴ ساعت بیشتر از ۵ بار نمی‌توانید اتصال را تأیید کنید.» | The limit already gives the reason and the window. |
| «برای ادامه‌ی اتصال، از صفحه‌ی حساب کاربری لینک جدیدی بگیرید.» | «از صفحه‌ی حساب کاربری لینک جدیدی بگیرید.» | The heading says the link expired; the sentence gives the next step. |
| «اگر درباره‌ی خرید یا سفارشتان سؤالی دارید، از دکمه‌ی «پشتیبانی» پیام بدهید تا پیام به دست ما برسد.» | «به پشتیبانی پیام بدهید.» | The word «پشتیبانی» is the link. |
| «می‌توانید جزئیات و اقدامات موردنیاز برای تحویل سفارش را در صفحه‌ی سفارش ببینید.» | «مراحل تحویل را در صفحه‌ی سفارش ببینید.» | A pointer names what the reader will find there and nothing more. |
| «رسید و خبرهای سفارش‌های بعدی به این نشانی می‌رسد. ایمیل سفارش‌هایی که قبلاً ثبت کرده‌اید، عوض نمی‌شود.» | «رسید و اطلاعات سفارش‌های بعدی به ایمیل شما ارسال می‌شود.» | Say what the address is for. |
| «اگر از لینک یک محصول به این صفحه رسیده‌اید، نامش را جستجو کنید یا از فهرست محصولات به خرید ادامه دهید.» | «شاید آدرس اشتباه است، یا این محصول را دیگر نمی‌فروشیم.» | A 404 keeps the reason; a second line can point to search. |
| «اگر می‌خواهید خرید بقیه‌ی محصولات را ادامه دهید، این مورد را از سبد خرید حذف کنید.» | «برای ادامه‌ی خرید، لطفاً این مورد را از سبد خرید خود حذف کنید.» | The item is already identified; give the action directly. |
| «برای خرید، محصولتان را از فهرست پیدا کنید و به سبد اضافه کنید.» | «برای شروع، یک محصول را انتخاب کنید.» | One step is enough for an empty cart. |
| «با ساخت شناسه‌ی جدید، شناسه‌ی قبلی همان لحظه از اعتبار می‌افتد.» | «با ساخت شناسه‌ی جدید، شناسه‌ی قبلی باطل می‌شود.» | State what happens to the previous identifier. |
| «برای تحویل فعلاً کاری لازم نیست.» | «فعلاً نیازی نیست کاری انجام دهید.» | The heading already gives the time; the reassurance stands on its own. |
| «این سفارش ایمیل ندارد.» | «برای این سفارش ایمیلی ثبت نشده است.» | An order does not "have" an email; say what was recorded. |
| «اطلاعات فعال‌سازی لازم است» | «برای فعال‌سازی به اطلاعات شما نیاز داریم» | The business says what it needs from the reader instead of an impersonal requirement. |
| «روزی که توضیحات محصول را با منابع بررسی کردید.» | «تاریخ آخرین بررسی صحت اطلاعات محصول» | A field hint names what the date vouches for. |
| «نتوانستیم کد را به ایمیل سفارش بفرستیم. چند دقیقه دیگر دوباره کد بگیرید.» | «ارسال کد ناموفق بود. چند دقیقه دیگر دوباره امتحان کنید.» | A failed send is said the way every app says it, and the next step is the ordinary «دوباره امتحان کنید»; «کد بگیرید» named a button, not what to do. The SMS route says «ارسال پیامک ناموفق بود» in the same shape (2026-12-06). |

## Building a line

The owner's rule (2026-11-10), with their own example: «تأیید پرداخت، پشتیبانی، تحویل و گزارش هر سفارش را هم در تلگرام پیگیری کنید.»

- **Content first, then one verb.** Name the concrete things, then the one verb that acts on them.
- **A second verb only for a second real action:** «رمز ایمیلتان را عوض کنید و به پشتیبانی خبر بدهید.» Never a chain that narrates what happens next: «این تلگرام وصل می‌شود و خبر سفارش‌ها هم می‌رسد. اگر حساب خودتان است، دکمه را بزنید.»
- **A complete thought a person would say,** never a clipped fragment: «پرداختتان نیمه‌کاره مانده؟», not «پرداخت نیمه‌کاره؟». A label or a short field hint carries its thought in context.
- **A label and its value** where a line only names something: «پشتیبانی: @handle».
- **One fluent sentence for one message,** even when it holds a condition, a place and an action, rather than chopped into fragments (2026-11-14). This never makes a line longer than its message: a label stays a label, a second message or a chain of «که» clauses becomes a second sentence, and a line that adds nothing is deleted.

## Register

| Surface | Register and tone |
|---|---|
| The FAQ: questions as users ask them, and the answers | Polite conversational Persian: «می‌تونید», «رو», «می‌شه» |
| Home and product pages | Standard written Persian, concrete and persuasive: what the product does for the reader |
| Other pages, account and order pages, error pages | Standard written Persian, natural and polite: «می‌توانید», «را», «می‌شود» |
| Emails | Standard written Persian, warm and complete; each email stands alone |
| Bot messages | Standard written Persian, natural and a little warm |
| SMS | Very short: the code, its purpose and the warning can be enough |
| Buttons, navigation, field labels | Short and predictable; a button is a verbal noun that names what happens («ثبت سفارش», «دریافت کد ورود»), never «ـید» |
| An admin or operator panel | Terse and operational; labels are noun phrases («عدد کمتر، اولویت بیشتر», «خالی = شروع فوری») |
| SEO text, articles, legal pages | Standard written Persian, without bureaucratic verbs |

A conversational answer still states money, time and guarantees exactly.

## Rules for every register

- **Address** is «شما» with «ـید», carried by the verb rather than repeated in every sentence. Never «تو», «واسه», «می‌تونین» or «می‌باشه».
- **Point of view that makes responsibility clear:** the reader is addressed by the verb, the business speaks as «ما» for what it did or will do («کد جدید را برایتان پیامک کردیم.»), and a condition is stated directly when that is what matters. No needless passive, and a direct instruction beats describing a limit: «ابتدا سفارش فعلی را پرداخت یا لغو کنید.»
- **One register per sentence:** «حسابتان» with «می‌توانید» ✓ · «حسابتون» with «می‌تونید» in the FAQ ✓ · never the two mixed.
- **No bureaucratic markers:** «می‌باشد», «می‌گردد», «صورت می‌گیرد», «جهت», «لذا», «نمایید», «مذکور», or a passive with «توسط».
- **Spelling never relaxes:**
  - a half-space in «می‌» and «ها»;
  - Persian «ی» and «ک», never Arabic «ي» and «ك»;
  - Persian digits in Persian text, Latin ones in URLs, emails and codes;
  - one ezafe style per product («ـه‌ی» or «ـهٔ»), chosen once and held by a test.
- **A Persian line never opens with a Latin word.** Telegram, plain-text email and many editors set a line's direction from its first letter: «سرویس Netflix …», not «Netflix …».
- **Punctuation:** «،», «؟» and «» always; at most one «؛» on a page; no em dash.
- **Numbers, not adjectives:** «تا ۱۲ ساعت», never «سریع» or «در کمترین زمان ممکن», and no superlative a number could replace.
- **One verb, two halves:** «تمام و … تبدیل کنید», not «تمام کنید و … تبدیل کنید»; fixed pairs stay («صبر کنید و دوباره امتحان کنید»).
- **Say a limit the way a person would:** «از این گزینه تا ۳ اشتراک می‌توانید بخرید.», not «حداکثر تعداد قابل افزودن: ۳ عدد».
- **A commitment** about money, time or a guarantee states its number, the point it counts from, and who acts. A promise printed site-wide is true of every product, or it is not printed.
- **Let a label do its job.** A badge names the state and a button the action; an explanation goes where the reader needs it to choose or act.
- **Length is a target, not a cap.** A sentence that commits money is never cut to make an answer shorter.
- **The market's own words and questions:** units and terms as buyers in that market say them, and questions buyers actually ask, in their own words, not what the business finds easy to say.
- **Marketing leads with what the product does,** through a task the reader recognizes. No founder story, lifestyle slogan, slang or invented evidence.
- **Product and brand names** keep their original spelling wherever users read them.
- **Admit a limitation where there is one.** Never invent a fact, a number or a quote.
- **Phrases that read as generated:**
  - «همچنین», «علاوه بر این», «لازم به ذکر است», «با خیال راحت», «نگران نباشید», «به راحتی», «تنها با چند کلیک», «تجربه‌ای بی‌نظیر», «در دنیای امروز», «نه تنها … بلکه»;
  - synonym pairs such as «امن و مطمئن»;
  - three adjectives in the same shape: «سریع، آسان و مطمئن».

  A list of concrete things, as in the owner's example above, is not this.

## The facts behind the words

Write down the event behind a line before editing it, and check it in the code branch that shows it.

- **Money:** an amount owed, a transfer made and a transfer recorded are three different events. Check the amount after discounts, which purchase it belongs to, the reason it is due and the condition that starts any wait. Never imply money has moved when it has not.
- **Errors and sign-in:** give the cause the system can establish and the next action the reader can take. Check which action was limited, whether the limit applies to the person, the number or the network, and whether a time is an upper bound or a countdown.
- **Security:** check who can trigger a message before reassuring the reader, and keep the warning beside the code it protects.
- **Delivery:** check what arrives, where the reader finds it, what they must verify and what support can do if they lose access.
- **Product content:** review the source before changing a claim, and keep the requirements and limits that help someone decide.
- **An irreversible action** says its full consequence where it is pressed: who is messaged, what stops, what cannot be undone.

## Before and after, with the reason

Each pair comes from PremShop. The right-hand column is the judgment to reuse.

| Situation | Weak | Better | Why |
|---|---|---|---|
| Delivery notice | «کد را از همان صفحه بگیرید و با آن ایمیل همین سفارش را تأیید کنید.» | «در صفحه‌ی سفارش «فرستادن کد به ایمیل» را بزنید و کدی را که به ایمیل سفارش می‌رسد، همان‌جا وارد کنید.» | Say what the reader does, in the page's own button words. The weak line described the system's check and pointed at a code that did not exist yet. |
| A paid purchase cancelled, refund owed | «مبلغ بازگشت وجه: … تومان. وضعیت واریز را در صفحه‌ی سفارش ببینید.» | «… برای دریافت آن، شماره‌ی کارت یا شبای حسابی به نام خودتان را طبق راهنمای صفحه‌ی سفارش برای پشتیبانی بفرستید. مبلغ را تا یک روز کاری پس از دریافت آن واریز می‌کنیم.» | Money owed is not money sent. Give the step that releases it and the commitment, and never imply a transfer. When the business failed, say why and apologize. |
| A cancellation with a zero refund | «مبلغی برای بازگشت وجه این خرید ثبت نشده است.» | «این خرید بازگشت وجهی ندارد.» | «ثبت نشده» reads as "not yet". State the outcome. |
| A sign-in limit | «برای این شماره چند بار کد ورود درخواست شده است. تا یک ساعت صبر کنید و دوباره امتحان کنید.» | «برای این شماره در یک ساعت فقط ۵ بار می‌توانید کد بگیرید. تا یک ساعت صبر کنید و دوباره امتحان کنید.» | State the rule and the retry window, and offer another channel where it works. A network limit gives the wait without blaming the reader. |
| A bot's footer | «پیام‌های این گفت‌وگو را نمی‌خوانیم.» | «پیام‌هایی که اینجا می‌نویسید به پشتیبانی نمی‌رسد.» | The consequence the reader cares about, not a refusal, with the way to a person beside it. |
| A security code nobody asked for | «اگر خودتان این کد را درخواست نکرده‌اید، کاری لازم نیست.» | «اگر خودتان این کد را نخواسته‌اید، ممکن است کس دیگری وارد حساب کاربری‌تان شده باشد. به پشتیبانی پیام بدهید.» | Only someone signed in could ask for this code, so reassurance was wrong. |
| A panel button that messages the customer | «ثبت درخواست اطلاعات» | «درخواست اطلاعات از مشتری», with the section saying the clock stops, the customer is messaged and the deadline cancels the purchase | An action that reaches a customer or cannot be undone says so where it is pressed. |
| Nothing to refund | «مبلغ بازپرداخت: رایگان» | «مبلغ بازپرداخت: ندارد.» | «رایگان» is a price word; a refund line states an amount. |
| An invitation to ask for help | «بگویید چه نیازی دارید تا در انتخاب کمکتان کنیم.» | «بگویید برای چه کاری می‌خواهید تا در انتخاب سرویس، نوع اکانت و مدت اشتراک کمکتان کنیم.» | Sell the conversation by naming the help it gives: the concrete things, then one verb. |
| A status label above its own sentence | «مهلت پرداخت تمام شد» as the label | «پایان مهلت پرداخت» | A label must not repeat the sentence printed beside it. |
| A password rule | «برای رمز عبور، کنار عدد از حروف یا علامت هم استفاده کنید.» | «رمز عبور نباید فقط عدد باشد.» | Say exactly what the validator rejects; the weaker rule promised more than the check enforces. |

## Checks

- **Tests in the product** hold what a pattern can see: the banned words, the brand's one spelling, word-for-word translations a pattern can match («در اختیار کسی نگذارید», «تعداد مجاز», «ارسالی»), conversational forms outside the FAQ, an em dash, Arabic «ي» and «ك», «می» without its half-space, the chosen ezafe, and a size cap on panel help.
- **A test keeps the owner's rewritten lines in the code:** it reads the voice section's table and fails when an owner line is no longer shipped or a line it replaced comes back, so changing one is the owner's decision and updates its row.
- **While writing,** this guide is the only source: no Persian-writing skill is installed (`machine/README.md`, "Persian writing: no skill"). Mechanics are held by the project's tests.
- **A reader** checks what no tool sees: chained verbs, clipped fragments, a line that reads as translated, and whether a sentence is true of the product in every branch that shows it.
- **The review of a copy pass** opens each changed view at phone and desktop widths with ordinary and long values, in its empty, blocked, expired and successful states, with plain-text email beside HTML and bot or SMS messages rendered from sample data with sending disabled. Old and new are compared by the same branch and the same data, and the owner sees them side by side.

## The project's glossary

Each project keeps a glossary of its concepts: the word to write, and the word not to. Start it on the first copy step. These choices held in PremShop and suit most products:

| Concept | Write | Not |
|---|---|---|
| The user's account with this product | «حساب کاربری» | «حساب» alone, if another kind of account exists |
| Phone number | «شماره‌ی موبایل» | «شماره تماس» |
| Sign-in code | «کد ورود» | «کد تأیید» |
| Nothing found | «پیدا نکردیم» | «پیدا نشد» |
| Search | «جستجو» | |
| Add | «افزودن» | «اضافه کردن», «ایجاد» |
| New (password, code, item) | «جدید» | «تازه» |
| Money | «تومان» (conversational FAQ: «تومن») | «ریال», except where a gateway requires it |
| Ezafe after a silent ه | «ـه‌ی» («مشاهده‌ی همه») | «مشاهده همه» |

---

## This project: «کارگاه پویا» (portfolio of a cabinet maker in Tehran)

This section is the project's own, as the guide above asks. Where `docs/persian-style-guide.md` disagrees with this file, this file wins.

**Surfaces and register:**
- Public site: standard written Persian, concrete. Pooya speaks in the first person singular («ساختم»، «کارگاهم»). There is no «ما» on the public site, because he is one person.
- Admin: terse and operational, addressed to Pooya's wife with «ـید».
- It is a portfolio, not a shop: no prices, no promises, no ordering language.

**Ezafe style:** «ـه‌ی» (for example «اندازه‌ی کابینت»).

**The owner's rewrites and rejections** (keep this table up to date):

| Rejected | The owner's verdict | Use instead |
|---|---|---|
| «کابینت و کمد را به اندازه همان دیوار می‌سازم» | Meaningless, "like Google Translate" | «سلام، پویا هستم. کابینت آشپزخانه و کمد دیواری می‌سازم.» |
| «از اولین متر تا آخرین پیچ، کار دست کس دیگری نمی‌افتد» | A forced idiom | «از اندازه‌گیری تا ساخت و نصب، همه‌ی مراحل کار را خودم انجام می‌دهم.» |
| «کار یک نجار در تهران» (tagline) | Awkward | «ساخت کابینت و کمد دیواری در تهران» |
| «پویا چوب» (business name) | Not interesting | «کارگاه پویا» |
| «تماس و سفارش» | Sales language on a portfolio | «راه‌های تماس» |
| «سلام، پویا هستم. کابینت آشپزخانه و کمد دیواری می‌سازم.» | Too narrow, boxes his work into kitchens and wardrobes | «طراحی و ساخت سفارشی کابینت و دکور چوبی» + «سلام، پویا هستم. از اندازه‌گیری تا ساخت و نصب، همه‌ی کار با خودم است.» |
| «کارگاهم در لشت‌نشای گیلان است. بیشتر کابینت آشپزخانه و کمد دیواری می‌سازم.» + checklist About body | Flat and robotic, uninteresting | Natural first-person craftsman prose explaining breadth of custom woodwork, attention to long-term daily-use details, and personal start-to-finish work |

**Glossary:**

| Concept | Write | Not |
|---|---|---|
| The business | «کارگاه پویا» | «پویا چوب» |
| A finished job | «کار» or «نمونه‌کار» | «پروژه» |
| The works page | «نمونه‌کارها» | «گالری»، «پورتفولیو» |
| Search | «جستجو» | |
| Trade terms | as in `docs/persian-style-guide.md` (ام‌دی‌اف، هایگلاس، ممبران، روکش گردو، ریل، لولا آرام‌بند…) | |
