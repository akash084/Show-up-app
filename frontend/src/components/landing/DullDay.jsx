/** Chapter 6, "The dull day" (paper, static): never miss twice, as two rows of seven squares. */
export default function DullDay() {
  return (
    <section className="ch dull g-paper" id="dull" data-chapter="The dull day" data-tone="paper">
      <div className="wrap">
        <h2 data-sc-in>Never miss twice.</h2>
        <p className="small dull-sub" data-sc-in>
          Discipline is the boring day, done small.
        </p>
        <div className="rows viz">
          <div className="mrow">
            <span className="mlab">Miss once</span>
            <div className="sq" role="img" aria-label="Three days done, one missed, then back on track">
              <i />
              <i />
              <i />
              <i className="x" />
              <i className="ret" />
              <i />
              <i />
            </div>
            <span className="mout good">An accident</span>
          </div>
          <div className="mrow">
            <span className="mlab">Miss twice</span>
            <div className="sq" role="img" aria-label="Three days done, then four missed in a row">
              <i />
              <i />
              <i />
              <i className="x" />
              <i className="x" />
              <i className="x fade" />
              <i className="x fade2" />
            </div>
            <span className="mout">A new habit</span>
          </div>
        </div>
      </div>
    </section>
  )
}
