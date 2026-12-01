<template>
  <CustomDialog :disable-close="saving" :title="$t('actions.requestChange')">
    <template #content>
      <v-card-text>
        <p
          class="text-body-1 text-justify text-medium-emphasis px-10 mb-2 mt-6"
        >
          {{ RevisionDialogInstruction }}
        </p>
        <v-row class="mb-4">
          <v-col cols="12" sm="12">
            <div class="ml-10 mt-6 d-flex align-center">
              <span class="text-subtitle-1 font-weight-bold">
                {{
                  $t('PetitionRevisionDialog.sendToLabel', {
                    role: $t(recipientRole),
                  })
                }}
              </span>
              <span class="ml-3 text-body-1">{{ recipientMail }}</span>
            </div>
          </v-col>
        </v-row>

        <v-form ref="form" v-model="isValid">
          <div v-if="!isApprover">
            <label
              for="reportSubject"
              class="text-subtitle-1 font-weight-medium ml-10"
            >
              {{ $t('PetitionRevisionDialog.subjectLabel') }}
            </label>
            <v-select
              id="reportSubject"
              v-model="reportSubject"
              :rules="[requiredRule]"
              :items="subjects"
              :label="$t('PetitionRevisionDialog.subjectPlaceholder')"
              class="mb-4"
              clearable
              :prepend-icon="icons.mdiEmailOutline"
            ></v-select>
          </div>

          <label
            for="reportText"
            class="text-subtitle-1 font-weight-medium ml-10"
          >
            {{ $t('PetitionRevisionDialog.messageLabel') }}
          </label>
          <v-textarea
            id="reportText"
            v-model="reportText"
            rows="6"
            auto-grow
            clearable
            counter
            :placeholder="$t('PetitionRevisionDialog.messagePlaceholder')"
            :prepend-icon="icons.mdiMessageTextOutline"
            :maxlength="500"
            :rules="[requiredRule]"
          ></v-textarea>
        </v-form>
      </v-card-text>
    </template>

    <template #actions>
      <v-btn
        :loading="saving"
        :disabled="!isValid"
        color="primary"
        @click="handleRevision"
      >
        {{ $t('actions.send') }}
        <template #loader>
          <ClockWorkLoader height="32" width="32"></ClockWorkLoader>
        </template>
      </v-btn>
    </template>

    <template #activator="{ props: activatorProps }">
      <slot name="activator" :props="activatorProps"></slot>
    </template>
  </CustomDialog>
</template>

<script setup>
import {
  mdiEmailOutline,
  mdiMessageTextOutline,
  mdiAccountOutline,
} from '@mdi/js';
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useStore } from 'vuex';
import { useRoute } from 'vue-router';
import { isStudent, isClerk, isApprover } from '@/utils/roleUtils';
import ContentApiService from '@/services/contentApiService.js';
import CustomDialog from '@/components/dialogs/base/CustomDialog.vue';
import Petition from '@/models/Petition';
import ClockWorkLoader from '@/icons/ClockWorkLoader.vue';

const props = defineProps({
  petition: {
    type: [Petition, null],
    required: true,
  },
});

const emit = defineEmits(['close', 'refresh']);

const store = useStore();
const { t } = useI18n();
const route = useRoute();
const saving = ref(false);

const icons = { mdiEmailOutline, mdiMessageTextOutline, mdiAccountOutline };
const studentSubjects = [
  t('PetitionRevisionDialog.studentSubjects.changeDates'),
  t('PetitionRevisionDialog.studentSubjects.changeHours'),
  t('PetitionRevisionDialog.studentSubjects.exceptionHours'),
  t('PetitionRevisionDialog.studentSubjects.others'),
];

const clerkSubjects = [
  t('PetitionRevisionDialog.clerkSubjects.missingDocuments'),
  t('PetitionRevisionDialog.clerkSubjects.incorrectDocuments'),
  t('PetitionRevisionDialog.clerkSubjects.incorrectData'),
  t('PetitionRevisionDialog.clerkSubjects.others'),
];

const requiredRule = (v) => !!v || t('validationRule.required');
const isValid = ref(false);
const reportSubject = ref('');
const reportText = ref('');

const recipientMail = computed(() => {
  return isClerk.value
    ? props.petition.student_mail
    : props.petition.supervisor_mail;
});

const recipientRole = computed(() => {
  return isClerk.value ? 'student' : 'supervisor';
});

const subjects = computed(() => {
  if (isClerk.value) {
    return clerkSubjects;
  } else if (isStudent.value) {
    return studentSubjects;
  }
  return [];
});

const RevisionDialogInstruction = computed(() => {
  if (isApprover.value) {
    return t('PetitionRevisionDialog.instruction.approver');
  } else if (isClerk.value) {
    return t('PetitionRevisionDialog.instruction.clerk');
  } else if (isStudent.value) {
    return t('PetitionRevisionDialog.instruction.student');
  }
  return '';
});

const handleClerkRevision = async () => {
  const petitionId = props.petition.id;
  const apiEndpoint = `/clerk/petitions/${petitionId}/request-revision`;
  const apiData = {
    message: reportText.value,
  };
  try {
    await ContentApiService.patch(apiEndpoint, apiData);
    store.dispatch('snackbar/setSnack', {
      message: t('PetitionRevisionDialog.success.clerkRevision'),
    });
  } catch (error) {
    console.error('Error handling Clerk revision:', error);
    const errorMessage = error.response?.data?.detail
      ? error.response.data.detail
      : t('errors.PetitionRevisionDialog.clerkRevision');
    store.dispatch('snackbar/setErrorSnacks', {
      message: errorMessage,
    });
  }
};

const handleApproverRevision = async () => {
  const apiEndpoint = `/approver/${route.query.budget_position_id}/${route.query.signature}`;
  const apiData = {
    message: reportText.value,
    budget_position_approved: false,
    revision_requested: true,
  };

  try {
    await ContentApiService.patch(apiEndpoint, apiData);
    store.dispatch('snackbar/setSnack', {
      message: t('PetitionRevisionDialog.success.approverRevision'),
    });
  } catch (error) {
    console.error('Error handling Approver revision:', error);
    const errorMessage = error.response?.data?.detail
      ? error.response.data.detail
      : t('errors.PetitionRevisionDialog.approverRevision');
    store.dispatch('snackbar/setErrorSnacks', {
      message: errorMessage,
    });
  }
};

const handleStudentRevision = async () => {
  const petitionId = props.petition.id;
  const apiEndpoint = `/students/petitions/${petitionId}/request-revision`;
  const apiData = {
    subject: reportSubject.value,
    message: reportText.value,
  };

  try {
    await ContentApiService.patch(apiEndpoint, apiData);
    store.dispatch('snackbar/setSnack', {
      message: t('PetitionRevisionDialog.success.studentRevision'),
    });
  } catch (error) {
    console.error('Error handling Student revision :', error);
    const errorMessage = error.response?.data?.detail
      ? error.response.data.detail
      : t('errors.PetitionRevisionDialog.studentRevision');
    store.dispatch('snackbar/setErrorSnacks', {
      message: errorMessage,
    });
  }
};
const handleRevision = async () => {
  saving.value = true;
  try {
    if (isApprover.value) {
      await handleApproverRevision();
    } else if (isClerk.value) {
      await handleClerkRevision();
    } else if (isStudent.value) {
      await handleStudentRevision();
    } else {
      store.dispatch('snackbar/setErrorSnacks', {
        message: t('errors.PetitionRevisionDialog.unhandledRole'),
      });
    }
  } finally {
    reportSubject.value = '';
    reportText.value = '';
    saving.value = false;
    emit('close');
    emit('refresh', { type: 'update', data: props.petition });
  }
};
</script>

<style scoped>
:deep(.v-input--readonly) {
  opacity: 0.8;
}
:deep(.v-input--readonly .v-field) {
  background-color: #f5f5f5;
}
</style>
