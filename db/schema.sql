CREATE TABLE IF NOT EXISTS bookings (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_name VARCHAR(80) NOT NULL,
  phone VARCHAR(24) NOT NULL,
  service_id VARCHAR(32) NOT NULL CHECK (service_id IN ('corte', 'corte-barba', 'barba')),
  booking_date DATE NOT NULL,
  booking_time TIME NOT NULL,
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes IN (20, 30, 45)),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT bookings_one_client_per_slot UNIQUE (booking_date, booking_time)
);

CREATE INDEX IF NOT EXISTS bookings_date_idx ON bookings (booking_date);
