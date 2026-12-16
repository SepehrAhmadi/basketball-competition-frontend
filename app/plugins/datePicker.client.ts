import { defineAsyncComponent } from "vue";

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.component(
    "date-picker",
    defineAsyncComponent(() => import("vue3-persian-datetime-picker")),
  );
});
