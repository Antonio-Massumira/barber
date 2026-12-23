CREATE TABLE IF NOT EXISTS bookings (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_name VARCHAR(80) NOT NULL,
  phone VARCHAR(24) NOT NULL,
  service_id VARCHAR(32) NOT NULL CHECK (service_id IN ('corte', 'corte-barba', 'barba')),
  booking_date DATE NOT NULL,
  booking_time TIME NOT NULL,
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes IN (20, 30, 45)),
  status VARCHAR(16) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  whatsapp_opt_in BOOLEAN NOT NULL DEFAULT FALSE,
  whatsapp_notified_at TIMESTAMPTZ,
  whatsapp_notification_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS status VARCHAR(16) NOT NULL DEFAULT 'pending'
  CHECK (status IN ('pending', 'confirmed', 'cancelled'));

ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS whatsapp_opt_in BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS whatsapp_notified_at TIMESTAMPTZ;

ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS whatsapp_notification_error TEXT;

ALTER TABLE bookings DROP CONSTRAINT IF EXISTS bookings_one_client_per_slot;

CREATE INDEX IF NOT EXISTS bookings_date_idx ON bookings (booking_date);
CREATE UNIQUE INDEX IF NOT EXISTS bookings_active_slot_unique
  ON bookings (booking_date, booking_time)
  WHERE status <> 'cancelled';
