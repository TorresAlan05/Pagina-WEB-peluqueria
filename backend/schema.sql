CREATE TABLE IF NOT EXISTS servicios (
  id     SERIAL PRIMARY KEY,
  nombre VARCHAR(80)   NOT NULL UNIQUE,
  precio NUMERIC(10,2) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS turnos (
  id               SERIAL PRIMARY KEY,
  usuario_uid      VARCHAR(128) NOT NULL,
  mail             VARCHAR(255) NOT NULL,
  nombre           VARCHAR(60)  NOT NULL,
  apellido         VARCHAR(60)  NOT NULL,
  servicio_id      INT          NOT NULL REFERENCES servicios(id),
  peluquero_uid    VARCHAR(128),
  peluquero_nombre VARCHAR(121),
  dia              DATE         NOT NULL,
  hora             TIME         NOT NULL,
  estado           VARCHAR(10)  NOT NULL DEFAULT 'Pendiente' CHECK (estado IN ('Pendiente', 'Finalizado')),
  observaciones    VARCHAR(500),
  creado_en        TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_peluquero_dia_hora UNIQUE (peluquero_uid, dia, hora)
);

CREATE INDEX IF NOT EXISTS idx_usuario ON turnos (usuario_uid);