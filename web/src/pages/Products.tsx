import type { ClubData } from "../../../shared/club";

export function Products({ images, showcase: { room, loader, figures } }: ClubData) {
  return (
    <>
      <div className="studio-product-title">
        <h1>Sản phẩm<span>.</span></h1>
        <p className="studio-label">Ba mô hình từ bàn thực hành.</p>
        <i className="studio-trace" />
      </div>
      <section className="studio-model studio-room">
        <div>
          <h2><span aria-hidden="true">01</span>{room.name}</h2>
          <p>{room.description}</p>
        </div>
        <img src={images.model} alt={room.alt} />
        <ol className="studio-timeline">
          {room.steps.map(step => <li key={step}>{step}</li>)}
        </ol>
        <i className="studio-trace" />
        <img src={images.lab} alt={room.detailAlt} loading="lazy" />
      </section>
      <section className="studio-model studio-loader studio-dark">
        <div>
          <h2><span aria-hidden="true">02</span>{loader.name}</h2>
          <p>{loader.description}</p>
          <i className="studio-trace" />
        </div>
        <img src={images.loader} alt={loader.alt} loading="lazy" />
      </section>
      <section className="studio-model studio-knight">
        <div>
          <h2><span aria-hidden="true">03</span>{figures.name} <br />{figures.subtitle}</h2>
          <p>{figures.description}<span> {figures.detail}</span>.</p>
          <strong>{figures.formats}</strong>
          <i className="studio-trace" />
        </div>
        <img src={images.knight} alt={figures.alt} loading="lazy" />
      </section>
    </>
  );
}
