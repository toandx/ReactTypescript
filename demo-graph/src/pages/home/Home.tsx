import { Badge, Button, Card, Carousel, Col, Container, Form, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './home.css';

const SLIDES = [
  { img: '/images/da_nang1.jpg', title: 'Discover Da Nang', text: 'Golden beaches, iconic bridges and fresh seafood.' },
  { img: '/images/da_nang2.jpg', title: 'Ba Na Hill', text: 'Slow mornings and warm evenings on the coast.' },
  { img: '/images/ha_long1.jpg', title: 'Ha Long Bay', text: 'Sail between thousands of limestone islands.' },
];

const DESTINATIONS = [
  { img: '/images/da_nang1.jpg', name: 'Da Nang', tag: 'Beach', days: '3 days', rating: 4.8, price: 189 },
  { img: '/images/ha_long1.jpg', name: 'Ha Long Bay', tag: 'Cruise', days: '2 days', rating: 4.9, price: 249 },
  { img: '/images/da_nang2.jpg', name: 'Ba Na Hills', tag: 'Relax', days: '4 days', rating: 4.7, price: 219 },
];

const FEATURES = [
  { icon: 'bi-shield-check', title: 'Safe & Trusted', text: 'Verified partners and secure booking.' },
  { icon: 'bi-cash-coin', title: 'Best Price', text: 'Great deals with no hidden fees.' },
  { icon: 'bi-headset', title: '24/7 Support', text: 'Friendly help whenever you need it.' },
  { icon: 'bi-geo-alt', title: 'Local Experts', text: 'Hand-picked tours by local guides.' },
];

function Home() {
  return (
    <div className="home">
      {/* Hero */}
      <section className="home-hero">
        <Carousel fade indicators controls={false} interval={5000} className="home-hero-carousel">
          {SLIDES.map((s) => (
            <Carousel.Item key={s.img}>
              <img className="d-block w-100 carousel-img" src={s.img} alt={s.title} />
              <div className="home-hero-overlay" />
              <Carousel.Caption className="home-hero-caption">
                <h1>{s.title}</h1>
                <p>{s.text}</p>
              </Carousel.Caption>
            </Carousel.Item>
          ))}
        </Carousel>

        {/* Search bar */}
        <Container className="home-search-wrap">
          <Form className="home-search" onSubmit={(e) => e.preventDefault()}>
            <Row className="g-2 align-items-end">
              <Col md={4}>
                <Form.Label><i className="bi bi-geo-alt-fill" /> Where to?</Form.Label>
                <Form.Select defaultValue="">
                  <option value="">Any destination</option>
                  {DESTINATIONS.map((d) => <option key={d.name}>{d.name}</option>)}
                </Form.Select>
              </Col>
              <Col md={3} sm={6}>
                <Form.Label><i className="bi bi-calendar-event" /> Check-in</Form.Label>
                <Form.Control type="date" />
              </Col>
              <Col md={3} sm={6}>
                <Form.Label><i className="bi bi-calendar-check" /> Check-out</Form.Label>
                <Form.Control type="date" />
              </Col>
              <Col md={2}>
                <Button type="submit" className="w-100 home-btn">
                  <i className="bi bi-search" /> Search
                </Button>
              </Col>
            </Row>
          </Form>
        </Container>
      </section>

      {/* Popular destinations */}
      <Container className="home-section">
        <div className="text-center mb-4">
          <span className="home-eyebrow">Popular destinations</span>
          <h2 className="home-title">Where will you go next?</h2>
        </div>
        <Row className="g-4">
          {DESTINATIONS.map((d) => (
            <Col key={d.name} md={6} lg={4}>
              <Card className="home-card h-100">
                <div className="home-card-img-wrap">
                  <Card.Img variant="top" src={d.img} alt={d.name} className="home-card-img" />
                  <Badge bg="light" text="dark" className="home-card-tag">{d.tag}</Badge>
                </div>
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start">
                    <Card.Title className="mb-1">{d.name}</Card.Title>
                    <span className="home-rating"><i className="bi bi-star-fill" /> {d.rating}</span>
                  </div>
                  <Card.Text className="text-muted small">
                    <i className="bi bi-clock" /> {d.days}
                  </Card.Text>
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <span className="text-muted small">from </span>
                      <span className="home-price">${d.price}</span>
                    </div>
                    <Button variant="outline-primary" size="sm" className="rounded-pill px-3">
                      Explore
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>

      {/* Why us */}
      <section className="home-features">
        <Container>
          <div className="text-center mb-4">
            <span className="home-eyebrow">Why travel with us</span>
            <h2 className="home-title">Made for happy trips</h2>
          </div>
          <Row className="g-4">
            {FEATURES.map((f) => (
              <Col key={f.title} sm={6} lg={3} className="text-center">
                <div className="home-feature-icon"><i className={`bi ${f.icon}`} /></div>
                <h5>{f.title}</h5>
                <p className="text-muted mb-0">{f.text}</p>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Call to action */}
      <Container className="home-section">
        <div className="home-cta">
          <div>
            <h3>Feeling lucky?</h3>
            <p className="mb-0">Can't decide where to go? Let the wheel pick your next adventure.</p>
          </div>
          <Button as={Link as any} to="/random" size="lg" className="home-btn-light">
            <i className="bi bi-bullseye" /> Spin the wheel
          </Button>
        </div>
      </Container>
    </div>
  );
}

export default Home;
