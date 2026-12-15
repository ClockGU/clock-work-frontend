<template>
  <div class="h-100 d-flex flex-column align-center justify-center">
    <v-row
      align="center"
      justify="center"
      role="main"
      class="flex-column ma-0"
      style="width: 100%"
    >
      <!-- Clock Icon Column (for mdAndUp) -->
      <v-col cols="12" style="justify-content: center">
        <ClockWorkIcon
          width="1000"
          style="max-width: 100%"
          aria-hidden="true"
        />
      </v-col>

      <!-- Cards Container -->
      <div
        class="d-flex flex-column align-center"
        style="gap: 24px; max-width: 600px; width: 100%"
      >
        <!-- Welcome Card -->

        <v-slide-y-transition>
          <v-card v-if="error" width="100%" color="error">
            <v-card-text class="text-white text-center font-weight-bold">
              {{ error }}
            </v-card-text>
          </v-card>
        </v-slide-y-transition>
      </div>
    </v-row>
    <v-row>
      <v-col cols="12">
        <v-card role="region" aria-label="Welcome Card">
          <v-card-text style="text-align: center">
            <h2>{{ $t('welcome') }}</h2>
          </v-card-text>
          <v-card-actions style="justify-content: center">
            <ButtonGoetheOAuth color="secondary">
              {{ $t('login') }}
            </ButtonGoetheOAuth>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import ClockIcon from '@/components/landing/ClockIcon.vue';
import ButtonGoetheOAuth from '@/components/landing/ButtonGoetheOAuth.vue';
import loginErrorHandler from '@/utils/loginErrorHandler';
import { useDisplay } from 'vuetify';
import { useStore } from 'vuex';
import { onMounted } from 'vue';
import ClockWorkIcon from '@/icons/ClockWorkIcon.vue';
const { mdAndUp } = useDisplay();
const store = useStore();
// Get the reactive error reference
const error = loginErrorHandler.getErrorRef();
onMounted(() => {
  store.dispatch('clearAllStates');
});
</script>
