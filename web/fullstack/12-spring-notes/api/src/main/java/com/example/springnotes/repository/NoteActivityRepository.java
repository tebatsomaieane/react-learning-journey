package com.example.springnotes.repository;

import com.example.springnotes.domain.NoteActivity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NoteActivityRepository extends JpaRepository<NoteActivity, Long> {
}
