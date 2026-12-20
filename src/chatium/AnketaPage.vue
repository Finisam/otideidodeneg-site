<template>
  <div class="an-fx" aria-hidden="true">
    <i
      v-for="(p, i) in dust"
      :key="'d' + i"
      class="an-dust"
      :style="{
        left: p.left + '%',
        top: p.top + '%',
        '--delay': p.delay + 's',
        '--dur': p.dur + 's',
        '--dx': p.dx + 'px',
        '--op': p.op,
      }"
    />
    <span
      v-for="(s, i) in stars"
      :key="'s' + i"
      class="an-star"
      :class="{ 'an-star--sm': s.sm }"
      :style="{
        left: s.left + '%',
        top: s.top + '%',
        '--delay': s.delay + 's',
      }"
    />
    <span
      v-for="(c, i) in coins"
      :key="'c' + i"
      class="an-fall"
      :class="{ 'an-fall--blur': c.blur }"
      :style="{
        left: c.left + '%',
        '--s': c.size + 'px',
        '--t': (c.dur * 1.35).toFixed(1) + 's',
        '--d': c.delay + 's',
        '--o': c.op,
        '--sway': c.sway + 'px',
      }"
    />
  </div>

  <div class="an-wrap">
    <header class="an-head">
      <span class="an-logo" aria-hidden="true">M</span>
      <div>
        <p class="an-head__title">От идеи до денег</p>
        <p class="an-head__sub">Анкета участника · уровень 1</p>
      </div>
    </header>

    <nav class="an-steps" aria-label="Шаги анкеты">
      <button
        v-for="s in steps"
        :key="s.n"
        type="button"
        class="an-step"
        :class="{ 'is-active': step === s.n, 'is-done': step > s.n }"
        :disabled="sent || s.n > step"
        :aria-current="step === s.n ? 'step' : undefined"
        @click="go(s.n)"
      >
        <span class="an-coin">{{ step > s.n ? "✓" : s.n + 1 }}</span>
        <span class="an-step__label">{{ s.label }}</span>
      </button>
    </nav>

    <section v-if="step === 0" class="charter" aria-labelledby="rules-title">
      <div class="charter-top">Шаг 1 из 5</div>
      <h1 id="rules-title">ВНИМАНИЕ!</h1>
      <p>Перед заполнением анкеты ознакомьтесь с правилами комьюнити.</p>
      <aside class="charter-roomreq" aria-labelledby="room-requirement-title">
        <h2 class="charter-roomreq__title" id="room-requirement-title">ВАЖНО — ОБЯЗАТЕЛЬНОЕ УСЛОВИЕ ВХОДА В КОМНАТУ</h2>
        <p class="charter-roomreq__lead"><strong>Для участия в игре обязательны КАМЕРА и МИКРОФОН.</strong></p>
        <ul class="charter-roomreq__list">
          <li><strong>Микрофон — строго обязателен без исключений</strong>, чтобы вы могли свободно общаться голосом с командой.</li>
          <li><strong>Камера — обязательна</strong> (подойдёт любая, даже самая простая на ноутбуке или телефоне; редкие поблажки возможны только по решению ведущего).</li>
          <li><strong>Участников без камеры и без микрофона мы удаляем из комнаты</strong>, чтобы не тормозить живую командную работу.</li>
        </ul>
      </aside>
      <ol>
        <li>В нашем комьюнити запрещена любая критика.</li>
        <li>В нашем комьюнити нет рангов, фамилий и отчеств. Здесь все просто Наташи, Саши, Лены, Димы…</li>
        <li>Запрещены оскорбления, унижения, дискриминация, насмешки, издевательства, переход на личности, а также любые угрозы — моральные, физические и психологические.</li>
        <li>Здесь не спорят о том, кто прав. Здесь ищут решения.</li>
        <li>Не даём непрошеных советов.</li>
        <li>Не перебиваем друг друга. Каждый имеет право быть услышанным.</li>
        <li>Не обесцениваем чужие идеи, мечты, достижения и опыт.</li>
        <li>Соблюдаем конфиденциальность. Всё личное, сказанное внутри комьюнити, остаётся внутри него.</li>
        <li>Не навязываем свои услуги, товары, убеждения и взгляды.</li>
        <li>Уважаем чужое время и выполняем взятые на себя обязательства.</li>
        <li>Не обсуждаем людей за их спиной.</li>
        <li>Не присваиваем чужие идеи и результаты труда.</li>
        <li>Каждый имеет право на ошибку.</li>
        <li>Вместо слов «Это невозможно» задаём вопрос «Как это можно сделать?».</li>
        <li>Здесь мы не конкурируем друг с другом, а помогаем друг другу расти.</li>
        <li>Относимся к другим так, как хотели бы, чтобы относились к нам.</li>
        <li>В нашем комьюнити нет зрителей. Каждый может внести свой вклад в общий результат.</li>
        <li>ИИ-помощник постоянно контролирует соблюдение правил во всех чатах нашего комьюнити.</li>
      </ol>
      <p class="charter-warning">Нарушитель будет немедленно и безвозвратно удалён из всех наших сообществ и всех проектов, в которых он участвует. Без предупреждений, обсуждений, исключений и возможности восстановления.</p>
      <p class="charter-respect">Уважайте друг друга и соблюдайте правила нашего комьюнити!</p>
      <label class="charter-agree">
        <input v-model="accepted" type="checkbox" required />
        <span>Я ознакомился с правилами комьюнити и принимаю их.</span>
      </label>
      <button type="button" class="an-primary" :disabled="!accepted" @click="next">Далее →</button>
    </section>

    <section v-else class="an-note" aria-live="polite">
      <span class="an-rosette" aria-hidden="true" />

      <span class="an-bill" aria-hidden="true">
        <i class="an-bill__corner an-bill__corner--tl">1000</i>
        <i class="an-bill__corner an-bill__corner--br">1000</i>
        <i class="an-bill__thread"></i>
        <i class="an-bill__seal">18+</i>
        <i class="an-bill__edge">от идеи до денег · билет на игру</i>
        <i class="an-logo an-bill__monogram">M</i>
        <i class="an-bill__sheen"></i>
      </span>

      <div class="an-serial">
        <span>Билет на игру · серия ОИ</span>
        <span>№ 000 118</span>
      </div>

      <div v-if="problem" class="an-field">
        <p class="an-kicker">Ссылка на анкету</p>
        <h1 class="an-title">Ссылка не подходит</h1>
        <p class="an-lead">{{ problem }}</p>
        <p class="an-hint">
          Напишите организатору в Telegram:
          <a
            :href="PAY_HELP_TELEGRAM"
            target="_blank"
            rel="noopener noreferrer"
            >{{ PAY_HELP_TELEGRAM }}</a
          >.
        </p>
      </div>

      <template v-if="!sent && !problem">
        <!-- Шаг 1. О вас -->
        <div v-if="step === 1">
          <p class="an-kicker">Шаг 2 из 5 · О вас</p>
          <h1 class="an-title">
            {{ known ? "О вас" : "Как вас зовут и как связаться" }}
          </h1>
          <p class="an-lead">
            Анкета займёт 8–10 минут. Игра идёт
            <b>по московскому времени (UTC+3)</b>, другого времени нет.
          </p>

          <div v-if="known" class="an-field">
            <span class="an-label">Контакты из заявки</span>
            <p class="an-hint">{{ knownLine }}</p>
            <p class="an-hint">
              Если что-то изменилось, напишите в Telegram — поправим.
            </p>
          </div>

          <template v-else>
            <div class="an-row2">
              <div class="an-field" :class="{ 'is-bad': errors.lastName }">
                <label class="an-label" for="lastName"
                  ><span class="an-num">1.</span> Фамилия</label
                >
                <input
                  id="lastName"
                  v-model.trim="form.lastName"
                  class="an-input"
                  type="text"
                  autocomplete="family-name"
                />
                <p v-if="errors.lastName" class="an-err">
                  {{ errors.lastName }}
                </p>
              </div>

              <div class="an-field" :class="{ 'is-bad': errors.name }">
                <label class="an-label" for="name"
                  ><span class="an-num">2.</span> Имя</label
                >
                <input
                  id="name"
                  v-model.trim="form.name"
                  class="an-input"
                  type="text"
                  autocomplete="given-name"
                />
                <p v-if="errors.name" class="an-err">{{ errors.name }}</p>
              </div>
            </div>

            <div class="an-field" :class="{ 'is-bad': errors.phone }">
              <label class="an-label" for="phone"
                ><span class="an-num">3.</span> Телефон</label
              >
              <input
                id="phone"
                v-model.trim="form.phone"
                class="an-input"
                type="tel"
                inputmode="tel"
                autocomplete="tel"
                placeholder="+7 900 000-00-00"
              />
              <p v-if="errors.phone" class="an-err">{{ errors.phone }}</p>
            </div>

            <div class="an-field" :class="{ 'is-bad': errors.email }">
              <label class="an-label" for="email"
                ><span class="an-num">4.</span> Email</label
              >
              <input
                id="email"
                v-model.trim="form.email"
                class="an-input"
                type="email"
                inputmode="email"
                autocomplete="email"
                placeholder="name@example.com"
              />
              <p class="an-hint">
                На этот адрес придут письма о допуске и оплате.
              </p>
              <p v-if="errors.email" class="an-err">{{ errors.email }}</p>
            </div>

            <div class="an-field">
              <label class="an-label" for="telegram">
                <span class="an-num">5.</span> Telegram<span class="an-opt"
                  >по желанию</span
                >
              </label>
              <input
                id="telegram"
                v-model.trim="form.telegram"
                class="an-input"
                type="text"
                placeholder="@имя"
              />
            </div>
          </template>

          <div class="an-field" :class="{ 'is-bad': errors.birthDate }">
            <label class="an-label" for="birthDate">
              <span class="an-num">{{ num(6) }}.</span> Дата рождения
            </label>
            <input
              id="birthDate"
              v-model.trim="form.birthDate"
              class="an-input"
              type="date"
              autocomplete="bday"
              :aria-invalid="Boolean(errors.birthDate)"
            />
            <p class="an-hint">
              Нужна для расчёта вашего уникального кода по авторской методике.
            </p>
            <p v-if="errors.birthDate" class="an-err">{{ errors.birthDate }}</p>
          </div>

          <div class="an-field" :class="{ 'is-bad': errors.age18 }">
            <span class="an-label"
              ><span class="an-num">{{ num(7) }}.</span> Возраст</span
            >
            <label
              class="an-check"
              :class="{ 'is-on': form.age18, 'is-bad': errors.age18 }"
            >
              <input v-model="form.age18" type="checkbox" />
              <span class="an-box" aria-hidden="true" />
              <span class="an-check__text">
                <b>Мне 18 лет или больше</b>
                <span class="an-check__hint"
                  >Участие в игре только с 18 лет, без исключений.</span
                >
              </span>
            </label>
            <p v-if="errors.age18" class="an-err">{{ errors.age18 }}</p>
          </div>

          <div class="an-field" :class="{ 'is-bad': errors.consentData }">
            <span class="an-label"
              ><span class="an-num">{{ num(8) }}.</span> Согласие</span
            >
            <label
              class="an-check"
              :class="{
                'is-on': form.consentData,
                'is-bad': errors.consentData,
              }"
            >
              <input v-model="form.consentData" type="checkbox" />
              <span class="an-box" aria-hidden="true" />
              <span class="an-check__text">
                <b>Я согласен(на) на обработку персональных данных</b>
                <span class="an-check__hint">
                  <b>Прочитайте внимательно.</b> Ставя галочку, вы даёте
                  согласие на обработку: фамилия, имя, телефон, email, Telegram
                  (если указан), дата рождения и ответы анкеты — чтобы
                  рассмотреть заявку, подобрать команду и допустить к игре.
                  Подробно:
                  <a href="/legal/consent" target="_blank" rel="noopener"
                    >условия согласия</a
                  >
                  и
                  <a href="/legal/policy" target="_blank" rel="noopener"
                    >политика обработки</a
                  >.
                </span>
              </span>
            </label>
            <p v-if="errors.consentData" class="an-err">
              {{ errors.consentData }}
            </p>
          </div>

          <div class="an-field" :class="{ 'is-bad': errors.recordingAck }">
            <span class="an-label">
              <span class="an-num">{{ num(9) }}.</span> Запись игры
            </span>
            <label
              class="an-check"
              :class="{
                'is-on': form.recordingAck,
                'is-bad': errors.recordingAck,
              }"
            >
              <input v-model="form.recordingAck" type="checkbox" />
              <span class="an-box" aria-hidden="true" />
              <span class="an-check__text">
                <b
                  >Ознакомлен(а), что игра записывается в Zoom и что на основе
                  записи могут быть созданы обезличенные материалы</b
                >
                <span class="an-check__hint">
                  Запись — часть формата: видео, звук и экран для внутреннего
                  разбора. Из записи можем делать производные материалы, включая
                  анимационные, с обезличиванием — без реального изображения и
                  голоса.
                  <a href="/legal/recording" target="_blank" rel="noopener"
                    >Условия записи</a
                  >.
                </span>
              </span>
            </label>
            <p v-if="errors.recordingAck" class="an-err">
              {{ errors.recordingAck }}
            </p>
          </div>

          <div class="an-field" :class="{ 'is-bad': errors.consentMedia }">
            <span class="an-label">
              <span class="an-num">{{ num(10) }}.</span> Публикация
            </span>
            <label
              class="an-check"
              :class="{
                'is-on': form.consentMedia,
                'is-bad': errors.consentMedia,
              }"
            >
              <input v-model="form.consentMedia" type="checkbox" />
              <span class="an-box" aria-hidden="true" />
              <span class="an-check__text">
                <b>Разрешаю публиковать свои фото и видео</b>
                <span class="an-check__hint">
                  Условие участия: материалы игры публикуются в YouTube и
                  соцсетях. Без этого согласия анкету не принять.
                  <a href="/legal/media" target="_blank" rel="noopener"
                    >Условия публикации</a
                  >.
                </span>
              </span>
            </label>
            <p v-if="errors.consentMedia" class="an-err">
              {{ errors.consentMedia }}
            </p>
          </div>

          <div class="an-field">
            <span class="an-label">
              <span class="an-num">{{ num(11) }}.</span> По желанию
            </span>

            <label class="an-check" :class="{ 'is-on': form.consentNews }">
              <input v-model="form.consentNews" type="checkbox" />
              <span class="an-box" aria-hidden="true" />
              <span class="an-check__text">
                <b>Хочу получать письма о следующих играх</b>
                <span class="an-check__hint">
                  Отдельное согласие на рассылку: анонсы, даты игр и
                  предложения.
                  <a href="/legal/mailing" target="_blank" rel="noopener"
                    >Условия</a
                  >. Отписаться можно в любом письме.
                </span>
              </span>
            </label>
          </div>
        </div>

        <!-- Шаг 2. Опыт и цели -->
        <div v-else-if="step === 2">
          <p class="an-kicker">Шаг 3 из 5 · Опыт и цели</p>
          <h1 class="an-title">Что вы умеете и чего хотите</h1>
          <p class="an-lead">
            Пишите простыми словами: где работали, что делали руками, что
            получилось. Это нужно, чтобы собрать команду, а не проверить вас.
          </p>

          <div class="an-field" :class="{ 'is-bad': errors.experience }">
            <label class="an-label" for="experience">
              <span class="an-num">12.</span> Где работали и что делали?
            </label>
            <textarea
              id="experience"
              v-model.trim="form.experience"
              class="an-area"
              rows="4"
              placeholder="Например: пять лет в продажах, своя мастерская, работа в офисе с документами"
              :aria-invalid="Boolean(errors.experience)"
            />
            <p class="an-hint">
              Работа, своё дело, проекты. Что делали лично и что получилось.
            </p>
            <p v-if="errors.experience" class="an-err">
              {{ errors.experience }}
            </p>
          </div>

          <fieldset class="an-field">
            <legend class="an-label">
              <span class="an-num">13.</span> Что умеете делать?
            </legend>
            <label
              v-for="skill in skillOptions"
              :key="skill"
              class="an-check"
              :class="{ 'is-on': form.skills.includes(skill) }"
            >
              <input
                type="checkbox"
                :value="skill"
                :checked="form.skills.includes(skill)"
                @change="toggleSkill(skill)"
              />
              <span class="an-box" aria-hidden="true" />
              <span class="an-check__text">{{ skill }}</span>
            </label>
            <p class="an-hint">Можно выбрать несколько или не выбирать.</p>
          </fieldset>

          <fieldset class="an-field" :class="{ 'is-bad': errors.selfRole }">
            <legend class="an-label">
              <span class="an-num">14.</span> Кем вы себя видите?
            </legend>
            <div class="an-choices">
              <label
                v-for="role in roleOptions"
                :key="role.name"
                class="an-choice"
                :class="{ 'is-on': form.selfRole.includes(role.name) }"
              >
                <input
                  v-model="form.selfRole"
                  type="checkbox"
                  name="selfRole"
                  :value="role.name"
                />
                <span class="an-box" aria-hidden="true" />
                <span
                  ><b>{{ role.name }}</b> — {{ role.hint }}</span
                >
              </label>
            </div>
            <p class="an-hint">
              Это ваше ощущение, а не тест: окончательную роль в команде
              определяют на игре.
            </p>
            <p v-if="errors.selfRole" class="an-err">{{ errors.selfRole }}</p>
          </fieldset>

          <fieldset class="an-field" :class="{ 'is-bad': errors.goals }">
            <legend class="an-label">
              <span class="an-num">15.</span> Что хотите получить от игры?
            </legend>
            <label
              v-for="goal in goalOptions"
              :key="goal"
              class="an-check"
              :class="{ 'is-on': form.goals.includes(goal) }"
            >
              <input
                type="checkbox"
                :value="goal"
                :checked="form.goals.includes(goal)"
                @change="toggleGoal(goal)"
              />
              <span class="an-box" aria-hidden="true" />
              <span class="an-check__text">{{ goal }}</span>
            </label>
            <p v-if="errors.goals" class="an-err">{{ errors.goals }}</p>
          </fieldset>
        </div>

        <!-- Шаг 3. Мой баланс -->
        <div v-else-if="step === 3">
          <p class="an-kicker">Шаг 4 из 5 · Баланс</p>
          <h1 class="an-title">Мой баланс</h1>
          <p class="an-lead">
            Насколько вы сейчас довольны каждой сферой жизни. Протяните полоску
            или нажмите цифру от 0 до 10 — сектор наберётся ступеньками от
            центра. 0 — совсем плохо, 10 — идеально.
          </p>

          <div class="an-field">
            <WheelScore
              uid="balance"
              v-model="form.balance"
              title="Мой баланс"
              hint="Восемь сфер жизни. Ставьте столько, сколько чувствуете сейчас."
              center="баланс"
              :sectors="balanceSectors"
            />
          </div>

          <p v-if="errors.balance" class="an-err">{{ errors.balance }}</p>
        </div>

        <!-- Шаг 4. Чем могу поделиться -->
        <div v-else>
          <p class="an-kicker">Шаг 5 из 5 · Вклад</p>
          <h1 class="an-title">Чем могу поделиться?</h1>
          <p class="an-lead">
            Сколько каждого ресурса вы готовы вложить в общий проект: время,
            навыки, опыт, идеи, знакомства, инструменты. 0 — ничего, 10 — много.
          </p>

          <div class="an-field">
            <WheelScore
              uid="share"
              v-model="form.share"
              title="Чем могу поделиться"
              hint="Шесть ресурсов. Ставьте столько, сколько реально готовы дать."
              center="вклад"
              :sectors="shareSectors"
            />
          </div>

          <p v-if="errors.share" class="an-err">{{ errors.share }}</p>

          <section class="payment" aria-labelledby="pay-title">
            <h2 id="pay-title">Оплата участия</h2>
            <label class="an-label" for="plan">Тариф</label>
            <select
              id="plan"
              v-model="tariff"
              :class="{ 'is-bad': errors.tariff }"
              @change="errors.tariff = ''"
            >
              <option disabled value="">Выберите тариф</option>
              <option
                v-for="t in TARIFFS"
                :key="t.id"
                :value="t.id"
                :disabled="soldOut(t.id)"
              >
                {{ t.title }} · {{ t.price
                }}{{
                  t.id === "expert" ? " — Билетов уже нет" : (tickets[t.id]?.text ? " — " + tickets[t.id]?.text?.toLowerCase() : "")
                }}
              </option>
            </select>
            <p v-if="errors.tariff" class="an-err" role="alert">
              {{ errors.tariff }}
            </p>
            <fieldset class="an-field" :class="{ 'is-bad': errors.payMethod }">
              <legend class="an-label">Как вам удобнее оплатить?</legend>
              <div class="an-choices">
                <label
                  v-for="m in PAY_METHODS"
                  :key="m.id"
                  class="an-choice"
                  :class="{ 'is-on': payMethod === m.id }"
                >
                  <input
                    v-model="payMethod"
                    type="radio"
                    name="payMethod"
                    :value="m.id"
                    @change="errors.payMethod = ''"
                  />
                  <span class="an-dot" aria-hidden="true" />
                  <span>{{ m.title }}</span>
                </label>
              </div>
              <p v-if="errors.payMethod" class="an-err" role="alert">
                {{ errors.payMethod }}
              </p>
            </fieldset>
            <p class="an-hint">
              После отправки анкеты откроется страница оплаты. Сама анкета
              ничего не списывает и данных карт не спрашивает.
            </p>
          </section>
        </div>

        <p v-if="serverError" class="an-err" role="alert">
          {{ serverError }}
          <br />Ваши ответы остались на странице. Если дело в связи, нажмите
          «Отправить анкету» ещё раз.
        </p>
        <p v-if="step === 4" class="help">
          Вопросы по оплате?
          <a :href="PAY_HELP_TELEGRAM" target="_blank" rel="noopener noreferrer"
            >Напишите в Telegram</a
          >
        </p>

        <div class="an-actions">
          <button v-if="step > 0" type="button" class="an-ghost" @click="back">
            Назад
          </button>
          <span v-else class="an-progress-note">8–10 минут · 4 шага</span>
          <button
            v-if="step < 4"
            type="button"
            class="an-primary"
            @click="next"
          >
            Дальше
          </button>
          <button
            v-else
            type="button"
            class="an-primary"
            :disabled="sending"
            @click="submit"
          >
            {{ sending ? "Отправляем…" : "Отправить анкету" }}
          </button>
        </div>
      </template>

      <div v-else-if="!problem" class="an-done">
        <div class="an-done__coin" aria-hidden="true">✓</div>
        <h2>Спасибо, анкета заполнена</h2>
        <p v-if="participantId" class="an-number">
          Ваш номер участника: <b>{{ participantId }}</b
          >. Дальше мы используем только его — без имени и контактов.
        </p>
        <p v-if="payUrl">Открываем страницу оплаты…</p>
        <a v-if="payUrl" class="an-primary" :href="payUrl">Перейти к оплате</a>
        <p v-else>
          Посмотрим ответы и напишем вам о допуске к игре и об оплате.
        </p>
      </div>
    </section>

    <p class="an-foot">
      «От идеи до денег» ·
      <a href="https://ot-idei-do-deneg.com/" rel="noopener">сайт игры</a><br />
      Ответы видит только владелец.
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from "vue";
import WheelScore from "./WheelScore.vue";
import type { WheelSector } from "./wheel-types";
import { anketaSubmit } from "../api/anketa";
import { biletyRoute } from "../api/bilety";
import {
  PAY_HELP_TELEGRAM,
  PAY_METHODS,
  TARIFFS,
  toTariffId,
  type PayMethod,
  type TariffId,
} from "../lib/tariffs";

type ContactPrefill = {
  lastName: string;
  name: string;
  phone: string;
  email: string;
  telegram: string;
};

const props = defineProps<{
  token?: string;
  requestId?: string;
  prefill?: ContactPrefill | null;
  problem?: string;
}>();

/* Контакты пришли из заявки по ссылке из письма — второй раз не спрашиваем. */
const known = computed(() => Boolean(props.prefill));
const knownLine = computed(() => {
  const p = props.prefill;
  if (!p) return "";
  return [p.lastName, p.name, p.phone, p.email].filter(Boolean).join(" · ");
});

/* Номера вопросов: без блока контактов они сдвигаются на пять. */
function num(n: number): number {
  return known.value ? n - 5 : n;
}

function queryParam(name: string): string {
  const fromCtx = (ctx as any)?.req?.query?.[name];
  if (fromCtx) return String(fromCtx);
  if (typeof location === "undefined") return "";
  return new URLSearchParams(location.search).get(name) ?? "";
}

/* Тариф приходит с сайта в ?tariff=; без него человек выбирает в конце. */
const selectedTariff = toTariffId(queryParam("tariff"));
const tariff = ref<TariffId | "">(selectedTariff === "expert" ? "" : selectedTariff);
const payMethod = ref<PayMethod | "">("");
const payUrl = ref("");

/* Остаток билетов с сервера; пока не загрузился — ничего не блокируем. */
const tickets = ref<Record<string, { left: number | null; text: string }>>({});
function soldOut(id: string): boolean {
  return id === "expert" || tickets.value[id]?.left === 0;
}
onMounted(async () => {
  try {
    const res = (await biletyRoute.run(ctx)) as {
      tickets?: typeof tickets.value;
    };
    tickets.value = res?.tickets ?? {};
    if (tariff.value && soldOut(tariff.value)) {
      tariff.value = "";
      errors.tariff = "Билеты выбранного тарифа закончились — выберите другой.";
    }
  } catch {
    /* без счётчика анкета работает как раньше: сервер всё равно проверит остаток */
  }
});

const steps = [
  { n: 0, label: "Правила" },
  { n: 1, label: "О вас" },
  { n: 2, label: "Опыт" },
  { n: 3, label: "Баланс" },
  { n: 4, label: "Вклад" },
];

const goalOptions = [
  "Проверить свою идею на реальных людях",
  "Понять, как выйти на первые деньги",
  "Найти команду и партнёров",
  "Разобраться в своих сильных сторонах",
  "Познакомиться с предпринимателями",
  "Получить конкретный план на неделю",
];

const skillOptions = [
  "Работать руками",
  "Работать головой",
  "Организовывать людей",
  "Организовывать мероприятия",
  "Продавать",
  "Работать на компьютере",
  "Считать деньги и вести учёт",
  "Терпение",
];

const roleOptions = [
  { name: "Креатор", hint: "рождает идеи" },
  { name: "Архитектор", hint: "работает с системой" },
  { name: "Энергет", hint: "действует" },
  { name: "Монетизатор", hint: "организует деньги" },
];

/* Палитра и порядок сфер — как в утверждённом образце, цвета чуть сочнее. */
const RAW_BALANCE: WheelSector[] = [
  { name: "Здоровье", color: "#FEBF00" },
  { name: "Финансы", color: "#8252C0" },
  { name: "Карьера", color: "#FF000C" },
  { name: "Личностный рост", color: "#80FF0B" },
  { name: "Духовность", color: "#88B0EB" },
  { name: "Отдых", color: "#EFE6AB" },
  { name: "Отношения", color: "#E84699" },
  { name: "Семья", color: "#F4FF00" },
];

const RAW_SHARE: WheelSector[] = [
  { name: "Время", color: "#FEBF00" },
  { name: "Навыки", color: "#80FF0B" },
  { name: "Опыт", color: "#8252C0" },
  { name: "Идеи и наблюдения", color: "#88B0EB" },
  { name: "Знакомства", color: "#E84699" },
  { name: "Инструменты и ресурсы", color: "#FF000C" },
];

const balanceSectors = RAW_BALANCE.map((s) => ({
  ...s,
  color: juicy(s.color),
}));
const shareSectors = RAW_SHARE.map((s) => ({ ...s, color: juicy(s.color) }));

const form = reactive({
  lastName: props.prefill?.lastName ?? "",
  name: props.prefill?.name ?? "",
  phone: props.prefill?.phone ?? "",
  email: props.prefill?.email ?? "",
  telegram: props.prefill?.telegram ?? "",
  birthDate: "",
  age18: false,
  consentData: false,
  recordingAck: false,
  consentNews: false,
  consentMedia: false,
  goals: [] as string[],
  selfRole: [] as string[],
  experience: "",
  skills: [] as string[],
  balance: Array<number | null>(8).fill(null) as (number | null)[],
  share: Array<number | null>(6).fill(null) as (number | null)[],
});

const participantId = ref("");
const accepted = ref(false);
const step = ref(0);
const sent = ref(false);
const sending = ref(false);
const serverError = ref("");
const errors = reactive<Record<string, string>>({});

function clearErrors() {
  for (const key of Object.keys(errors)) delete errors[key];
}

function toggleSkill(skill: string) {
  const i = form.skills.indexOf(skill);
  if (i >= 0) form.skills.splice(i, 1);
  else form.skills.push(skill);
}

function toggleGoal(goal: string) {
  const i = form.goals.indexOf(goal);
  if (i >= 0) form.goals.splice(i, 1);
  else form.goals.push(goal);
}

function balanceFilled() {
  return form.balance.every((v) => v !== null);
}

function shareFilled() {
  return form.share.every((v) => v !== null);
}

function validate(): boolean {
  clearErrors();

  if (step.value === 1) {
    if (!known.value) {
      if (!form.lastName) errors.lastName = "Укажите фамилию.";
      if (!form.name) errors.name = "Укажите имя.";
      if (!form.phone)
        errors.phone = "Укажите телефон — по нему мы свяжемся перед игрой.";
      else if (!/^\+?[\d\s()-]{7,}$/.test(form.phone))
        errors.phone = "Проверьте номер: цифры, можно с + и пробелами.";
      if (!form.email) errors.email = "Укажите email — на него придут письма.";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
        errors.email = "Проверьте адрес: похоже, в нём опечатка.";
    }
    if (!form.birthDate)
      errors.birthDate =
        "Укажите дату рождения — без неё не посчитать уникальный код.";
    if (!form.age18) errors.age18 = "Без подтверждения 18+ участие невозможно.";
    if (!form.consentData)
      errors.consentData =
        "Без согласия на обработку данных анкету принять нельзя.";
    if (!form.recordingAck)
      errors.recordingAck =
        "Подтвердите, что знаете о записи игры, — без этого участие невозможно.";
    if (!form.consentMedia)
      errors.consentMedia =
        "Без согласия на публикацию фото и видео участие невозможно.";
  }

  if (step.value === 2) {
    if (form.experience.trim().length < 10) {
      errors.experience =
        "Напишите пару строк об опыте: где работали и что делали.";
    }
    if (!form.goals.length) errors.goals = "Выберите хотя бы один вариант.";
    if (!form.selfRole.length) errors.selfRole = "Выберите хотя бы одну роль.";
  }

  if (step.value === 3 && !balanceFilled()) {
    errors.balance = "Оцените все секторы шкалы баланса.";
  }

  if (step.value === 4) {
    if (!shareFilled()) errors.share = "Оцените все секторы шкалы вклада.";
    if (!tariff.value || soldOut(tariff.value)) errors.tariff = "Выберите тариф участия.";
    if (!payMethod.value) errors.payMethod = "Выберите способ оплаты.";
  }

  return Object.keys(errors).length === 0;
}

function next() {
  if (!accepted.value) return;
  if (step.value !== 0 && !validate()) return;
  step.value = Math.min(4, step.value + 1);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function back() {
  clearErrors();
  step.value = Math.max(0, step.value - 1);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function go(n: number) {
  if (n > step.value || (n > 0 && !accepted.value)) return;
  clearErrors();
  step.value = n;
}

async function submit() {
  if (!accepted.value || step.value !== 4) return;
  if (!validate() || sending.value) return;

  sending.value = true;
  serverError.value = "";

  try {
    const result = await anketaSubmit.run(ctx, {
      rulesAccepted: accepted.value,
      token: queryParam("token") || props.token || "",
      lastName: form.lastName,
      name: form.name,
      phone: form.phone,
      email: form.email,
      telegram: form.telegram,
      birthDate: form.birthDate,
      age18: form.age18,
      consent: form.consentData,
      recordingAck: form.recordingAck,
      consentNews: form.consentNews,
      consentMedia: form.consentMedia,
      goals: form.goals,
      experience: form.experience,
      skills: form.skills,
      selfRoles: [...form.selfRole],
      tariff: tariff.value,
      payMethod: payMethod.value,
      balance: form.balance.map((v) => v ?? 0),
      share: form.share.map((v) => v ?? 0),
    });

    const saved = result as { personId?: string; payKey?: string };
    participantId.value = String(saved?.personId ?? "");
    sent.value = true;
    if (saved?.payKey) {
      payUrl.value = `/ot-idei-do-deneg/oplata?key=${encodeURIComponent(saved.payKey)}`;
      window.location.assign(payUrl.value);
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (error) {
    serverError.value =
      error instanceof Error
        ? error.message
        : "Не удалось отправить анкету. Попробуйте ещё раз.";
  } finally {
    sending.value = false;
  }
}

/* Цвета образца, но чуть сочнее: поднимаем насыщенность, лёгкость почти не трогаем. */
function juicy(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  let h = 0;
  let s = 0;

  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }

  s = Math.min(1, s * 1.18 + 0.04);
  const l2 = Math.min(0.62, Math.max(0.34, l * 1.01));

  const c = (1 - Math.abs(2 * l2 - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l2 - c / 2;
  let r2 = 0;
  let g2 = 0;
  let b2 = 0;

  if (h < 60) [r2, g2, b2] = [c, x, 0];
  else if (h < 120) [r2, g2, b2] = [x, c, 0];
  else if (h < 180) [r2, g2, b2] = [0, c, x];
  else if (h < 240) [r2, g2, b2] = [0, x, c];
  else if (h < 300) [r2, g2, b2] = [x, 0, c];
  else [r2, g2, b2] = [c, 0, x];

  const to = (v: number) =>
    Math.round((v + m) * 255)
      .toString(16)
      .padStart(2, "0");

  return `#${to(r2)}${to(g2)}${to(b2)}`;
}

/* Блёстки и брызги: положения заданы заранее, чтобы не прыгали при перерисовке. */
const dust = [
  { left: 6, top: 72, delay: 0, dur: 16, dx: 18, op: 0.5 },
  { left: 14, top: 88, delay: 2.4, dur: 19, dx: -14, op: 0.7 },
  { left: 23, top: 64, delay: 5.1, dur: 15, dx: 24, op: 0.45 },
  { left: 31, top: 92, delay: 1.2, dur: 21, dx: -20, op: 0.6 },
  { left: 42, top: 78, delay: 3.6, dur: 17, dx: 12, op: 0.5 },
  { left: 51, top: 95, delay: 6.2, dur: 20, dx: -16, op: 0.65 },
  { left: 59, top: 70, delay: 0.8, dur: 18, dx: 20, op: 0.4 },
  { left: 67, top: 86, delay: 4.4, dur: 16, dx: -22, op: 0.55 },
  { left: 74, top: 62, delay: 2.0, dur: 22, dx: 14, op: 0.5 },
  { left: 82, top: 90, delay: 7.1, dur: 19, dx: -18, op: 0.6 },
  { left: 89, top: 74, delay: 3.1, dur: 17, dx: 16, op: 0.45 },
  { left: 95, top: 58, delay: 5.6, dur: 20, dx: -12, op: 0.5 },
  { left: 10, top: 40, delay: 8.2, dur: 23, dx: 22, op: 0.35 },
  { left: 47, top: 34, delay: 9.4, dur: 21, dx: -20, op: 0.3 },
  { left: 78, top: 44, delay: 6.8, dur: 24, dx: 18, op: 0.35 },
];

const stars = [
  { left: 12, top: 22, delay: 0.4, sm: false },
  { left: 84, top: 18, delay: 1.6, sm: true },
  { left: 28, top: 46, delay: 3.2, sm: true },
  { left: 70, top: 52, delay: 2.2, sm: false },
  { left: 46, top: 14, delay: 4.1, sm: true },
  { left: 92, top: 60, delay: 5.0, sm: true },
];

const coins = [
  { left: 4, size: 30, dur: 8.5, delay: -1.2, op: 0.55, sway: 22, blur: false },
  {
    left: 11,
    size: 18,
    dur: 11.5,
    delay: -5.4,
    op: 0.35,
    sway: -16,
    blur: true,
  },
  { left: 18, size: 24, dur: 9.8, delay: -2.8, op: 0.5, sway: 14, blur: false },
  {
    left: 26,
    size: 14,
    dur: 12.5,
    delay: -8.1,
    op: 0.3,
    sway: -20,
    blur: true,
  },
  { left: 33, size: 34, dur: 7.6, delay: -3.9, op: 0.6, sway: 26, blur: false },
  {
    left: 41,
    size: 20,
    dur: 10.4,
    delay: -6.7,
    op: 0.4,
    sway: -14,
    blur: false,
  },
  { left: 48, size: 26, dur: 9.1, delay: -0.6, op: 0.5, sway: 18, blur: false },
  {
    left: 56,
    size: 15,
    dur: 13.2,
    delay: -9.5,
    op: 0.3,
    sway: -22,
    blur: true,
  },
  {
    left: 63,
    size: 32,
    dur: 8.2,
    delay: -4.6,
    op: 0.55,
    sway: 24,
    blur: false,
  },
  {
    left: 70,
    size: 19,
    dur: 11.1,
    delay: -7.3,
    op: 0.38,
    sway: -16,
    blur: true,
  },
  { left: 77, size: 25, dur: 9.6, delay: -1.9, op: 0.5, sway: 20, blur: false },
  {
    left: 84,
    size: 14,
    dur: 12.8,
    delay: -10.2,
    op: 0.3,
    sway: -18,
    blur: true,
  },
  {
    left: 90,
    size: 30,
    dur: 8.8,
    delay: -5.9,
    op: 0.55,
    sway: 16,
    blur: false,
  },
  {
    left: 96,
    size: 21,
    dur: 10.9,
    delay: -2.3,
    op: 0.45,
    sway: -24,
    blur: false,
  },
  {
    left: 22,
    size: 16,
    dur: 13.6,
    delay: -11.4,
    op: 0.28,
    sway: 12,
    blur: true,
  },
  {
    left: 66,
    size: 12,
    dur: 14.2,
    delay: -12.1,
    op: 0.25,
    sway: -12,
    blur: true,
  },
];
</script>
