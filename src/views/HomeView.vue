<template>
  <section>
    <h2>Introduzione</h2>
    <p>
      Gestisci facilmente le tue attività con una semplice applicazione web.
    </p>
    <p>
      Questa applicazione ti permette di organizzare i tuoi task e tenere traccia
      delle cose da fare.
    </p>
    <RouterLink :to="{ name: 'tasks' }">Vai alla lista dei task</RouterLink>
    <!-- <RouterLink :to="{ name: 'task:start' }">Vai alla lista dei task</RouterLink> -->
  </section>
</template>