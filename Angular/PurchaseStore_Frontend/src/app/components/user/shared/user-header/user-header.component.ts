import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-user-header',
  templateUrl: './user-header.component.html',
  styleUrls: ['./user-header.component.scss']
})
export class UserHeaderComponent implements OnInit {

  isLoggedIn: boolean = false;
  userName: string = '';

  constructor(private router: Router, private toastr: ToastrService) {}

  ngOnInit(): void {
    // simulate login check; replace with your actual auth logic
    const user = localStorage.getItem('user');
    if (user) {
      this.isLoggedIn = true;
      this.userName = JSON.parse(user).name || 'User';
    }
  }

  logout(): void {
    localStorage.removeItem('user');
    this.isLoggedIn = false;
    this.userName = '';
    this.toastr.success('Logged out successfully');
    this.router.navigate(['/']);
  }
}
