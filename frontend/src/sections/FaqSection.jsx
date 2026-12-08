/*import { useState } from "react";
import { FEST_CONFIG } from "../utils/festConfig";

export default function FaqSection() {
  const [openIdx, setOpenIdx] = useState(null);

  return (
    <section id="faqs" className="faqgrid">
      <div className="faqs-container">
        <div className="mb-10 text-center">
          <h2 className="about-main-title mb-0">FAQs</h2>
        </div>

        <div className="flex flex-col gap-2">
          {FEST_CONFIG.faqs.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q} className="faq-item">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="faq-question w-full text-left"
                >
                  <span className="font-display text-base font-bold text-[#ebddf7] sm:text-lg">
                    {idx + 1}.
                  </span>
                  <span className="flex-1 font-display text-sm font-medium text-[#ebddf7] sm:text-base">
                    {item.q}
                  </span>
                  <span className="font-display text-xl font-bold text-white">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                {isOpen && <p className="faq-answer">{item.a}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}*/
