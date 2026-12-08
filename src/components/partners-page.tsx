const partners = [
  { name: "BearVault", src: "/pictures/2024-05-bearvault-logo-v.png" },
  { name: "LEKI", src: "/pictures/2024-04-leki-logo-black-freespace-e1714748925230.png" },
  { name: "Big Agnes", src: "/pictures/2022-02-bigagneslogo.jpg" },
  { name: "Gregory", src: "/pictures/2022-02-gregory.png" },
  { name: "Leave No Trace", src: "/pictures/2022-03-leave-no-trace-logo-e1564090391314-220x131-1.png" },
  { name: "Yosemite Chamber of Commerce", src: "/pictures/2022-03-yosemite-chamber-logo.webp" },
  { name: "Tuolumne County", src: "/pictures/2022-03-tuolumne-county-logo-e1564090359560-220x104-1.png" },
  { name: "Sierra Nevada Geotourism", src: "/pictures/2022-03-sierra-nevada-geotourism.jpg" },
  { name: "America Outdoors", src: "/pictures/2022-03-ao-outfittermember-v-fullcolor-white-bg-for-web-200x150-1.jpg" },
];

export function PartnersPage() {
  return (
    <div>
      <p className="max-w-3xl text-[15px] leading-relaxed">
        Whether by outfitting our wilderness programs with industry-leading backpacking equipment or donating critical funds to support our nonprofit youth scholarship program, our Partners in Adventure support is critical to our mission of getting more people outdoors. These partners, all of which share our vision for making America’s National Park wilderness more accessible to the general public, enable us to both equip our staff and guests with necessary gear and safety equipment and provide more funds for our scholarship program, enabling more young people to participate in and be inspired by our youth programs.
      </p>
      <p className="mt-4 font-medium text-forest">Endless thanks to the following companies for their ongoing support.</p>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {partners.map((partner) => (
          <li key={partner.src} className="flex h-36 items-center justify-center rounded-3xl border border-line bg-card px-5">
            <img src={partner.src} alt={partner.name} className="max-h-20 w-auto max-w-full object-contain" />
          </li>
        ))}
      </ul>
    </div>
  );
}
