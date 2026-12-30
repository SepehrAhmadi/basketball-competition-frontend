<script setup lang="ts">
import type { ComboboxInputEmits, ComboboxInputProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import SearchIcon from "../../icon/search.vue";
import { reactiveOmit } from "@vueuse/core";
import { ComboboxInput, useForwardPropsEmits } from "reka-ui";
import { cn } from "@/lib/utils";

defineOptions({
    inheritAttrs: false,
});

const props = defineProps<
    ComboboxInputProps & {
        class?: HTMLAttributes["class"];
    }
>();

const emits = defineEmits<ComboboxInputEmits>();

const delegatedProps = reactiveOmit(props, "class");

const forwarded = useForwardPropsEmits(delegatedProps, emits);
</script>

<template>
    <div
        data-slot="command-input-wrapper"
        class="flex h-9 items-center gap-2 border-b bg-white px-3 dark:bg-transparent"
    >
        <ComboboxInput
            data-slot="command-input"
            :class="
                cn(
                    'placeholder:text-muted-foreground/50 dark:placeholder:text-muted-foreground/45 placeholder:text-[11px] md:placeholder:text-xs flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-hidden disabled:cursor-not-allowed disabled:opacity-50',
                    props.class,
                )
            "
            v-bind="{ ...$attrs, ...forwarded }"
        >
            <slot />
        </ComboboxInput>
        <SearchIcon class="size-4 shrink-0 opacity-50" />
    </div>
</template>
