-- Sinkronisasi skema hingga Modul Autentikasi v2 (non-destruktif, backward-compatible)
-- Kolom baru pada users bersifat nullable atau memiliki nilai default agar data lama tetap valid.

-- AlterTable
ALTER TABLE `edukasi` ADD COLUMN `foto` LONGTEXT NULL,
    ADD COLUMN `penulis` VARCHAR(100) NULL,
    ADD COLUMN `ringkasan` TEXT NULL;

-- AlterTable
ALTER TABLE `langkah_resep` MODIFY `foto_step` LONGTEXT NULL;

-- AlterTable
ALTER TABLE `media_konten` MODIFY `url_file` LONGTEXT NOT NULL;

-- AlterTable
ALTER TABLE `resep` ADD COLUMN `kategori_resep` VARCHAR(100) NULL,
    ADD COLUMN `status_publikasi` VARCHAR(50) NOT NULL DEFAULT 'PUBLISHED',
    MODIFY `foto_resep` LONGTEXT NOT NULL;

-- AlterTable
ALTER TABLE `restoran` ADD COLUMN `foto_sertifikat` LONGTEXT NULL,
    ADD COLUMN `lembaga_penerbit` VARCHAR(100) NULL DEFAULT 'BPJPH RI',
    ADD COLUMN `status_verifikasi` VARCHAR(50) NOT NULL DEFAULT 'VERIFIED',
    ADD COLUMN `tanggal_terbit_sertifikat` DATETIME(3) NULL,
    MODIFY `foto_utama` LONGTEXT NOT NULL;

-- AlterTable
ALTER TABLE `ulasan_restoran` MODIFY `foto_ulasan` LONGTEXT NULL;

-- AlterTable
ALTER TABLE `users` ADD COLUMN `failed_login_attempts` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `is_dummy` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `locked_until` DATETIME(3) NULL,
    ADD COLUMN `reset_token_expires` DATETIME(3) NULL,
    ADD COLUMN `reset_token_hash` VARCHAR(255) NULL,
    MODIFY `foto_profil` LONGTEXT NULL;

-- AlterTable
ALTER TABLE `wisata_halal` ADD COLUMN `status_verifikasi` VARCHAR(50) NOT NULL DEFAULT 'VERIFIED',
    MODIFY `foto_destinasi` LONGTEXT NOT NULL;

-- CreateTable
CREATE TABLE `media` (
    `id` CHAR(36) NOT NULL,
    `admin_id` CHAR(36) NULL,
    `judul` VARCHAR(255) NOT NULL,
    `tipe_media` VARCHAR(50) NOT NULL,
    `embed_url` VARCHAR(255) NULL,
    `host` VARCHAR(100) NULL,
    `narasumber` VARCHAR(150) NULL,
    `deskripsi` TEXT NULL,
    `status_publikasi` VARCHAR(50) NOT NULL DEFAULT 'PUBLISHED',
    `foto` LONGTEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `favorit_tipe_entitas_entitas_id_idx` ON `favorit`(`tipe_entitas`, `entitas_id`);

-- CreateIndex
CREATE UNIQUE INDEX `favorit_user_id_tipe_entitas_entitas_id_key` ON `favorit`(`user_id`, `tipe_entitas`, `entitas_id`);

-- CreateIndex
CREATE INDEX `komentar_tipe_entitas_entitas_id_idx` ON `komentar`(`tipe_entitas`, `entitas_id`);

-- CreateIndex
CREATE UNIQUE INDEX `roles_nama_role_key` ON `roles`(`nama_role`);

-- CreateIndex
CREATE UNIQUE INDEX `ulasan_restoran_user_id_restoran_id_key` ON `ulasan_restoran`(`user_id`, `restoran_id`);

-- CreateIndex
CREATE INDEX `users_reset_token_hash_idx` ON `users`(`reset_token_hash`);

-- AddForeignKey
ALTER TABLE `media` ADD CONSTRAINT `media_admin_id_fkey` FOREIGN KEY (`admin_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
