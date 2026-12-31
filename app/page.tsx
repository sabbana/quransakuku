const experiences = [
  { name: "Baca", description: "Bacaan Al-Qur’an belum tersedia." },
  { name: "Tonton", description: "Visual pendamping dan tilawah belum tersedia." },
  { name: "Pelajari", description: "Tafsir dan materi pembelajaran belum tersedia." },
];

export default function Home() {
  return (
    <main>
      <header>
        <h1>Qur’an Saku</h1>
        <p>Ruang untuk membaca, menyimak, dan belajar Al-Qur’an.</p>
      </header>
      <ul aria-label="Mode Qur’an Saku">
        {experiences.map(({ name, description }) => (
          <li key={name}>
            <h2>{name}</h2>
            <p>{description}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
