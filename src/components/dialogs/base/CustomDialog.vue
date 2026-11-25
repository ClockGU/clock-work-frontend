<template>
  <v-dialog
    v-model="model"
    :persistent="persistent"
    :fullscreen="fullscreen"
    :max-width="maxWidth"
    transition="slide-y-reverse-transition"
    role="dialog"
  >
    <!-- Activator Slot -->
    <template #activator="props">
      <slot name="activator" v-bind="props"></slot>
    </template>

    <v-card>
      <!-- Title Section -->

      <v-card-title
        class="text-h6 font-weight-bold bg-grey-lighten-2 d-flex justify-space-between align-center"
      >
        <span class="text-h6 pa-2">{{ title }}</span>

        <!-- Close Button -->
        <v-btn
          :disabled="disableClose"
          icon
          variant="text"
          class="text-grey-darken-2"
          :ripple="false"
          :aria-label="$t('actions.close')"
          @click="handleClose"
        >
          <v-icon>{{ icons.mdiClose }}</v-icon>
        </v-btn>
      </v-card-title>

      <v-divider class="my-0" />
      <!-- Main Content Slot -->
      <v-card-text class="px-6">
        <slot
          name="content"
          :events="{ close: handleClose, disableClose: disableClose }"
        ></slot>
      </v-card-text>
      <!-- Actions Slot -->
      <v-card-actions class="pa-4">
        <v-btn
          :disabled="disableClose"
          color="grey-darken-1"
          variant="text"
          :aria-label="$t('actions.cancel')"
          @click="handleClose"
        >
          {{ $t('actions.cancel') }}
        </v-btn>
        <slot name="actions"></slot>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { mdiClose } from '@mdi/js';

const props = defineProps({
  title: {
    type: String,
    required: true,
  },
  maxWidth: {
    type: [Number, String],
    default: 800,
  },
  persistent: {
    type: Boolean,
    default: false,
  },
  fullscreen: {
    type: Boolean,
    default: false,
  },
  customClose: {
    type: Function,
    required: false,
  },
  disableClose: {
    type: Boolean,
    required: false,
    default: false,
  },
});

const icons = { mdiClose };
const model = defineModel({
  type: Boolean,
  default: false,
});

const handleClose = () => {
  if (props.customClose) {
    props.customClose();
  } else {
    model.value = false;
  }
};
</script>
