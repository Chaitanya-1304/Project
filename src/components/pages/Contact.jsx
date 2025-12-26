import React from "react";
import "./Home2.css";

const Home = () => {
  return (
    <div >
      <section className="section">
        <div className="container">
          <div className="row">
            <div className="col-md-12 text-center">
              <h3 className="main-heading">Contact Us</h3>
              <div className="underline mx-auto"></div>
              <p className="lead-text">
                If you have any questions or need further information, please
                feel free to reach out to us. We are here to help!
              </p>
              <br />
            </div>
          </div>
          <div className="row justify-content-center">
            <div className="col-md-8">
              <div className="vision-mission-card">
                <h4
                  style={{ color: "var(--primary-color)", textAlign: "center" }}
                >
                  Send us a Message
                </h4>
                <form action="">
                  <div className="mb-3">
                    <label
                      htmlFor="exampleFormControlInput1"
                      className="form-label"
                    >
                      Email address
                    </label>
                    <input
                      type="email"
                      className="form-control"
                      id="exampleFormControlInput1"
                      placeholder="Enter your email"
                    />
                  </div>
                  <div className="mb-3">
                    <label
                      htmlFor="exampleFormControlTextarea1"
                      className="form-label"
                    >
                      Your Message
                    </label>
                    <textarea
                      className="form-control"
                      id="exampleFormControlTextarea1"
                      rows="3"
                    ></textarea>
                  </div>
                  <div className="text-center">
                    <button
                      type="submit"
                      className="btn"
                      style={{
                        backgroundColor: "var(--primary-color)",
                      }}
                    >
                      Submit
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
