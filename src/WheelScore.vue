<template>
  <figure class="an-ws">
    <figcaption class="an-ws__head">
      <h2 class="an-ws__title">{{ title }}</h2>
      <p class="an-ws__hint">{{ hint }}</p>
    </figcaption>

    <div class="an-ws__layout">
      <svg
        class="an-ws__svg"
        viewBox="-45 0 510 420"
        role="group"
        :aria-label="title"
      >
        <defs>
          <filter
            :id="`glow-${uid}`"
            x="-30%"
            y="-30%"
            width="160%"
            height="160%"
          >
            <feGaussianBlur in="SourceGraphic" stdDeviation="2.2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <radialGradient :id="`bg-${uid}`" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stop-color="#1B3B2B" />
            <stop offset="100%" stop-color="#06110C" />
          </radialGradient>

          <radialGradient
            v-for="(s, i) in sectors"
            :key="`g-${i}`"
            :id="`g-${uid}-${i}`"
            gradientUnits="userSpaceOnUse"
            :cx="cx"
            :cy="cy"
            :r="r1"
          >
            <stop offset="0%" :stop-color="shade(s.color, 0.55)" />
            <stop offset="45%" :stop-color="shade(s.color, 0.15)" />
            <stop offset="80%" :stop-color="s.color" />
            <stop offset="100%" :stop-color="shade(s.color, -0.35)" />
          </radialGradient>

          <radialGradient :id="`sheen-${uid}`" cx="38%" cy="28%" r="70%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.28" />
            <stop offset="45%" stop-color="#ffffff" stop-opacity="0.06" />
            <stop offset="100%" stop-color="#000000" stop-opacity="0.22" />
          </radialGradient>
        </defs>

        <circle
          :cx="cx"
          :cy="cy"
          :r="r1 + 10"
          :fill="`url(#bg-${uid})`"
          stroke="#2F5240"
          stroke-width="1.5"
        />

        <g v-for="(s, i) in sectors" :key="`s-${i}`">
          <g>
            <path
              v-for="step in 10"
              :key="step"
              :d="cellPath(i, step)"
              :fill="isOn(i, step) ? `url(#g-${uid}-${i})` : '#173327'"
              :stroke="isOn(i, step) ? shade(s.color, -0.55) : '#0A1A12'"
              stroke-width="0.8"
              class="an-ws__cell"
              :style="{
                filter: isOn(i, step) ? `url(#glow-${uid})` : 'none',
                transitionDelay: delays[`${i}-${step}`] ?? '0ms',
              }"
              @click="set(i, step)"
            />
          </g>

          <path :d="sectorPath(i)" class="an-ws__ring" />

          <text
            :x="labelPos(i).x"
            :y="labelPos(i).y"
            :text-anchor="'middle'"
            class="an-ws__label"
            dominant-baseline="middle"
          >
            <tspan
              v-for="(line, j) in labelPos(i).lines"
              :key="j"
              :x="labelPos(i).x"
              :dy="
                j === 0
                  ? labelPos(i).lines.length > 1
                    ? '-0.3em'
                    : 0
                  : '1.15em'
              "
            >
              {{ line }}
            </tspan>
          </text>
        </g>

        <circle
          :cx="cx"
          :cy="cy"
          :r="r1"
          :fill="`url(#sheen-${uid})`"
          pointer-events="none"
        />
        <circle
          :cx="cx"
          :cy="cy"
          :r="r0 - 3"
          fill="#0B1D15"
          stroke="#3A6650"
          stroke-width="1.2"
        />
        <text :x="cx" :y="cy - 3" text-anchor="middle" class="an-ws__avg">
          {{ average }}
        </text>
        <text :x="cx" :y="cy + 16" text-anchor="middle" class="an-ws__cap">
          {{ center }}
        </text>
      </svg>

      <div class="an-ws__list">
        <div
          v-for="(s, i) in sectors"
          :key="`r-${i}`"
          class="an-ws__row"
          :class="{ 'is-todo': values[i] === null }"
        >
          <span
            class="an-ws__dot"
            :style="dotStyle(s.color)"
            aria-hidden="true"
          />

          <div class="an-ws__ctrl">
            <label class="an-ws__name" :for="`${uid}-r-${i}`">{{
              s.name
            }}</label>
            <input
              :id="`${uid}-r-${i}`"
              class="an-ws__range"
              type="range"
              min="0"
              max="10"
              step="1"
              :value="values[i] ?? 0"
              :style="{ '--c': s.color, '--p': `${(values[i] ?? 0) * 10}%` }"
              :aria-valuetext="
                values[i] === null ? 'не оценено' : `${values[i]} из 10`
              "
              @input="onRange(i, $event)"
            />
            <div
              class="an-ws__steps"
              role="group"
              :aria-label="`${s.name}: выбрать цифру`"
            >
              <button
                v-for="k in 11"
                :key="k"
                type="button"
                :class="{ 'is-on': values[i] === k - 1 }"
                :style="{ '--c': s.color }"
                :aria-pressed="values[i] === k - 1"
                :aria-label="String(k - 1)"
                @click="set(i, k - 1)"
              >
                {{ k - 1 }}
              </button>
            </div>
          </div>

          <span class="an-ws__val" :class="{ 'is-empty': values[i] === null }">
            {{ values[i] ?? "—" }}
          </span>
        </div>

        <p class="an-ws__status" :class="{ 'is-done': remaining === 0 }">
          {{
            remaining === 0
              ? "Все секторы оценены"
              : `Осталось оценить: ${remaining} из ${sectors.length}`
          }}
        </p>
      </div>
    </div>
  </figure>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import type { WheelSector } from "./wheel-types";

const props = defineProps<{
  uid: string;
  title: string;
  hint: string;
  center: string;
  sectors: WheelSector[];
  modelValue: (number | null)[];
}>();

const emit = defineEmits<{
  "update:modelValue": [values: (number | null)[]];
}>();

const cx = 210;
const cy = 210;
const r0 = 38;
const r1 = 168;
const gapDeg = 1.6;

const values = ref<(number | null)[]>([...props.modelValue]);
const delays = reactive<Record<string, string>>({});

watch(
  () => props.modelValue,
  (next) => {
    values.value = [...next];
  },
  { deep: true },
);

const span = computed(() => 360 / props.sectors.length);
const ringW = computed(() => (r1 - r0) / 10);
const remaining = computed(() => values.value.filter((v) => v === null).length);
const average = computed(() => {
  const filled = values.value.filter((v): v is number => v !== null);
  if (!filled.length) return "–";
  return (filled.reduce((a, b) => a + b, 0) / filled.length).toFixed(1);
});

function point(r: number, deg: number) {
  const a = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

function arcPath(inner: number, outer: number, a1: number, a2: number) {
  const p1 = point(outer, a1);
  const p2 = point(outer, a2);
  const p3 = point(inner, a2);
  const p4 = point(inner, a1);
  const large = a2 - a1 > 180 ? 1 : 0;
  return `M${p1.x},${p1.y} A${outer},${outer} 0 ${large} 1 ${p2.x},${p2.y} L${p3.x},${p3.y} A${inner},${inner} 0 ${large} 0 ${p4.x},${p4.y} Z`;
}

function sectorAngles(i: number) {
  const a1 = i * span.value + gapDeg / 2;
  const a2 = (i + 1) * span.value - gapDeg / 2;
  return { a1, a2 };
}

function cellPath(i: number, step: number) {
  const { a1, a2 } = sectorAngles(i);
  const inner = r0 + (step - 1) * ringW.value + 0.7;
  const outer = r0 + step * ringW.value - 0.7;
  return arcPath(inner, outer, a1, a2);
}

function sectorPath(i: number) {
  const { a1, a2 } = sectorAngles(i);
  return arcPath(r0, r1, a1, a2);
}

function labelPos(i: number) {
  const { a1, a2 } = sectorAngles(i);
  const mid = (a1 + a2) / 2;
  const p = point(r1 + 28, mid);
  const name = props.sectors[i]?.name ?? "";
  const words = name.split(" ");
  const lines =
    words.length > 1 && name.length > 10
      ? [words[0] ?? name, words.slice(1).join(" ")]
      : [name];
  return { x: p.x, y: p.y, lines };
}

function isOn(i: number, step: number) {
  const v = values.value[i];
  return v !== null && v !== undefined && step <= v;
}

function set(i: number, next: number) {
  const prev = values.value[i] ?? 0;
  if (prev === next) return;

  const copy = [...values.value];
  copy[i] = next;
  values.value = copy;

  for (let s = 1; s <= 10; s += 1) {
    const growing = next > prev && s > prev && s <= next;
    delays[`${i}-${s}`] = growing ? `${(s - prev - 1) * 45}ms` : "0ms";
  }

  emit("update:modelValue", copy);
}

function onRange(i: number, event: Event) {
  const target = event.target as HTMLInputElement;
  set(i, Number(target.value));
}

function shade(hex: string, f: number) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16;
  let g = (n >> 8) & 255;
  let b = n & 255;
  const t = f > 0 ? 255 : 0;
  const p = Math.abs(f);
  r = Math.round(r + (t - r) * p);
  g = Math.round(g + (t - g) * p);
  b = Math.round(b + (t - b) * p);
  return `rgb(${r},${g},${b})`;
}

function dotStyle(color: string) {
  return {
    background: `radial-gradient(circle at 35% 30%, ${shade(color, 0.5)}, ${color} 60%, ${shade(color, -0.3)})`,
    color,
  };
}
</script>
