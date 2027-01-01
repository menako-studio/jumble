/** Teks antarmuka dengan kata Inggris di antara tanda bintang: "Kata *is* dipakai dengan *she*." */
export function EnText({ text }: { text: string }) {
  return text.split('*').map((part, i) =>
    i % 2 === 1 ? (
      <b key={i} lang="en" className="font-extrabold">
        {part}
      </b>
    ) : (
      part
    ),
  );
}
