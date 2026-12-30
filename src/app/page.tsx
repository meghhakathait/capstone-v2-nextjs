import Carousel from "@/components/Carausel";
import { db } from "@/prisma/db";
import Image from "next/image";
import Link from "next/link";

export default async function Home() {
  // fetches all slider items and sorts them according to the order field.
  const slider = await db.orm.public.SliderItem.where({ isActive: true })
    .orderBy((s) => s.order.desc())
    .limit(4)
    .all();
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-full flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
        {/* carousel */}
        <section>
          {/* <div className="w-full h-112.5">
            <div>
              {slider.map((s) => (
                <div key={s.id}>
                  <Image
                    src={s.imageUrl}
                    alt={s.title}
                    width={1200}
                    height={450}
                    className="w-full h-full object-cover rounded-lg"
                  />
                  <h1>{s.title}</h1>
                  <p>{s.description}</p>
                  <Link href={s.cta}>Shop Now</Link>
                </div>
              ))}
            </div> */}
            {slider.length > 0 ? (
              <Carousel slides={slider} />
            ) : (
              <p>No slides available</p>
            )}
          {/* </div> */}
        </section>
      </main>
    </div>
  );
}
