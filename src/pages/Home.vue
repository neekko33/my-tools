<template>
  <div class="mx-auto max-w-xl mt-[30vh] flex flex-col gap-4">
    <h1 class="font-bold text-2xl">My Tools</h1>
    <router-link class="btn" to="/log">Heroku Log Reader</router-link>
    <router-link class="btn" to="/ip">IP Whitelist Editor</router-link>
  </div>
</template>
<style scoped>
  @import '../style.css';

  .btn {
    @apply px-6 py-3 bg-sky-500 text-white rounded-lg shadow-md hover:bg-sky-600 transition-colors duration-300;
  }
</style>
