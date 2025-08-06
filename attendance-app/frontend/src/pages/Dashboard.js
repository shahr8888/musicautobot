import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Button,
  Box,
  Card,
  CardContent,
  Alert,
  Chip,
} from '@mui/material';
import {
  Login,
  Logout,
  Schedule,
  Person,
  AccessTime,
} from '@mui/icons-material';
import { useAuth } from '../hooks/useAuth';
import { attendanceAPI } from '../services/api';

const Dashboard = () => {
  const { user } = useAuth();
  const [todayRecord, setTodayRecord] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTodayRecord();
  }, []);

  const fetchTodayRecord = async () => {
    try {
      const response = await attendanceAPI.getTodayRecord();
      setTodayRecord(response.data);
    } catch (error) {
      // No record for today is fine
    }
  };

  const handleCheckIn = async () => {
    setLoading(true);
    setError('');
    setMessage('');
    
    try {
      const response = await attendanceAPI.checkIn();
      setMessage(response.data.message);
      await fetchTodayRecord();
    } catch (error) {
      setError(error.response?.data?.detail || 'Check-in failed');
    }
    
    setLoading(false);
  };

  const handleCheckOut = async () => {
    setLoading(true);
    setError('');
    setMessage('');
    
    try {
      const response = await attendanceAPI.checkOut();
      setMessage(`${response.data.message} - Hours worked: ${response.data.hours_worked}`);
      await fetchTodayRecord();
    } catch (error) {
      setError(error.response?.data?.detail || 'Check-out failed');
    }
    
    setLoading(false);
  };

  const formatTime = (timeString) => {
    if (!timeString) return 'Not recorded';
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString();
  };

  const getCurrentTime = () => {
    return new Date().toLocaleTimeString();
  };

  const getCurrentDate = () => {
    return new Date().toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" gutterBottom>
        Welcome back, {user?.name}!
      </Typography>
      
      <Grid container spacing={3}>
        {/* Current Time Card */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <AccessTime sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="h6">Current Time</Typography>
              </Box>
              <Typography variant="h4" color="primary">
                {getCurrentTime()}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                {getCurrentDate()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* User Info Card */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Person sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="h6">Employee Info</Typography>
              </Box>
              <Typography variant="body1">ID: {user?.employee_id}</Typography>
              <Typography variant="body1">Department: {user?.department}</Typography>
              <Chip 
                label={user?.role?.toUpperCase()} 
                color={user?.role === 'admin' ? 'secondary' : 'primary'}
                size="small"
                sx={{ mt: 1 }}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Today's Status Card */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Schedule sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="h6">Today's Status</Typography>
              </Box>
              <Typography variant="body1">
                Check-in: {formatTime(todayRecord?.check_in_time)}
              </Typography>
              <Typography variant="body1">
                Check-out: {formatTime(todayRecord?.check_out_time)}
              </Typography>
              {todayRecord?.hours_worked && (
                <Typography variant="body1" color="success.main">
                  Hours worked: {todayRecord.hours_worked}h
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Check-in/Check-out Actions */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>
              Attendance Actions
            </Typography>
            
            {message && (
              <Alert severity="success" sx={{ mb: 2 }}>
                {message}
              </Alert>
            )}
            
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                color="success"
                startIcon={<Login />}
                onClick={handleCheckIn}
                disabled={loading || (todayRecord?.check_in_time && !todayRecord?.check_out_time)}
                size="large"
              >
                {todayRecord?.check_in_time ? 'Already Checked In' : 'Check In'}
              </Button>
              
              <Button
                variant="contained"
                color="error"
                startIcon={<Logout />}
                onClick={handleCheckOut}
                disabled={loading || !todayRecord?.check_in_time || todayRecord?.check_out_time}
                size="large"
              >
                {todayRecord?.check_out_time ? 'Already Checked Out' : 'Check Out'}
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Dashboard;