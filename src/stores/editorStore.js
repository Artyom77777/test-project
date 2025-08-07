import { writable } from 'svelte/store';

// Основные данные протокола пациента
export const protocolData = writable({
  patient: {
    name: 'Анисимова Александра Григорьевна',
    birthDate: '28.08.1987',
    age: '37 лет',
    gender: 'женский'
  },
  survey: {
    generalCondition: '',
    examination: {
      weight: '',
      height: '',
      bmi: '',
      heartRate: '',
      bloodPressure: '',
      temperature: ''
    },
    medicalHistory: '',
    complaints: '',
    allergies: '',
    drugIntolerance: '',
    currentTreatment: ''
  },
  preliminaryConclusion: '',
  recommendations: '',
  prescribedTreatment: '',
  diagnoses: []
});

// Статус протокола (черновик, сохранён, ожидается)
export const protocolStatus = writable('pending'); 